import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';
import { SparePartRequestStatus } from './enums/spare-part-request-status.enum';

export type SPRRow = {
  spare_part_request_id: number;
  request_date: Date;
  status: string;
  requested_by: string;
  considered_by: string | null;
  task_no: number;
  repair_request_id: number;
  rejected_reason: string | null;
};

export type SPRItemRow = {
  spare_part_request_id: number;
  part_id: number;
  part_name: string;
  quantity: number;
};

export type PartRow = {
  part_id: number;
  part_name: string;
  unit: string;
  available: number
  quantity: number;
};

export type PRRow = {
  purchase_request_id: string;
  status: string;
  task_no: number | null;
  repair_request_id: number;
};

export type PRItemRow = {
  purchase_request_id: string;
  part_id: number;
  quantity: number;
};

@Injectable()
export class SparePartRequestRepository {
  constructor(private readonly db: DbService) { }

  async findTaskByTaskNo(taskNo: number) {
    const rows = await this.db.queryRows<{ task_no: number; technician_id: string; task_status: string }>(
      `SELECT task_no, 
      technician_id, 
      task_status 
      FROM repair_task 
      WHERE 
      task_no = ? LIMIT 1`,
      [taskNo],
    );
    return rows[0] ?? null;
  }

  async findAll(): Promise<SPRRow[]> {
    return this.db.queryRows<SPRRow>(
      `SELECT 
      spare_part_request_id, 
      request_date, 
      status, 
      (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
      (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
      task_no, 
      repair_request_id
     FROM spare_part_request r
     ORDER BY 
     CASE
       WHEN r.status = 'new' THEN 0
       ELSE 1
     END,
     spare_part_request_id DESC`
    );
  }


  async findPartsByIds(partIds: number[]): Promise<PartRow[]> {
    if (!partIds.length) return [];
    const ph = partIds.map(() => '?').join(',');
    return this.db.queryRows<PartRow>(
      `SELECT part_id, 
      part_name, 
      unit, 
      available, 
      quantity 
      FROM spare_part 
      WHERE part_id IN (${ph})`,
      partIds,
    );
  }

  async findSPRById(id: number): Promise<SPRRow & { purchase_request_id?: number | null } | null> {
    const rows = await this.db.queryRows<any>(
      `
    SELECT 
      r.spare_part_request_id,
      r.request_date,
      r.status,
      (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
      (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
      r.task_no,
      r.repair_request_id,
      r.rejected_reason,
      (
        SELECT p.purchase_request_id 
        FROM spare_part_purchase p
        WHERE p.spare_part_request_id = r.spare_part_request_id
        LIMIT 1
      ) AS purchase_request_id
    FROM spare_part_request r
    WHERE r.spare_part_request_id = ?
    LIMIT 1
    `,
      [id],
    );

    return rows[0] ?? null;
  }

  async findSPRItems(id: number): Promise<SPRItemRow[]> {
    return this.db.queryRows<SPRItemRow>(
      `SELECT 
        l.spare_part_request_id,
        l.part_id,
        (SELECT p.part_name 
         FROM spare_part p 
         WHERE p.part_id = l.part_id 
         LIMIT 1) AS part_name,
        l.quantity
     FROM spare_part_request_list l
     WHERE l.spare_part_request_id = ?`,
      [id],
    );
  }

  async listSPRByTask(taskNo: number): Promise<SPRRow[]> {
    return this.db.queryRows<SPRRow>(
      `SELECT spare_part_request_id,
       request_date, 
       status,
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
       task_no,
       repair_request_id
       FROM spare_part_request r
       WHERE task_no = ?
       ORDER BY 
       CASE
         WHEN r.status = 'new' THEN 0
         ELSE 1
       END,
       spare_part_request_id DESC`,
      [taskNo],
    );
  }

  async listSPRByUserId(userId: number): Promise<SPRRow[]> {
    return this.db.queryRows<SPRRow>(
      `SELECT spare_part_request_id,
       request_date, 
       status,
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
       task_no,
       repair_request_id
       FROM spare_part_request r
       WHERE requested_by = ?
       ORDER BY 
       CASE
         WHEN r.status = 'new' THEN 0
         ELSE 1
       END,
       spare_part_request_id DESC`,
      [userId],
    );
  }


  async updateSPRStatus(id: number, status: SparePartRequestStatus, by: string, reason?: string | null) {
    return this.db.exec(
      `UPDATE spare_part_request
         SET status = ?, considered_by = ?, rejected_reason = ?
       WHERE spare_part_request_id = ?`,
      [status, by, reason ?? null, id],
    );
  }

  async updateSPRStatusTx(conn: any, sprId: number, status: string, approvedBy?: string | null) {
    return execTx(
      conn,
      `
    UPDATE spare_part_request
    SET status = ?, considered_by = ?
    WHERE spare_part_request_id = ?
    `,
      [status, approvedBy ?? null, sprId],
    );
  }

  async updatePartAvailableTx(conn: any, partId: number, newAvailable: number) {
    return execTx(
      conn,
      `
    UPDATE spare_part
    SET available = ?
    WHERE part_id = ?
    `,
      [newAvailable, partId],
    );
  }

  async getPRsByTaskOrRR(taskNo: number, rrId: number): Promise<PRRow[]> {
    return this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, status, task_no, repair_request_id
       FROM spare_part_purchase
       WHERE task_no = ? OR repair_request_id = ?`,
      [taskNo, rrId],
    );
  }

  async getPRItemsByPRIds(prIds: string[]): Promise<PRItemRow[]> {
    if (!prIds.length) return [];
    const ph = prIds.map(() => '?').join(',');
    return this.db.queryRows<PRItemRow>(
      `SELECT purchase_request_id, part_id, quantity
       FROM spare_part_purchase_list WHERE purchase_request_id IN (${ph})`,
      prIds,
    );
  }

  // ======= In-Transaction =======
  async insertSPRTx(conn: any, payload: { status: string; requestedBy: string; taskNo: number; repairRequestId: number }) {
    return execTx(
      conn,
      `INSERT INTO spare_part_request (request_date, status, requested_by, task_no, repair_request_id)
       VALUES (NOW(), ?, ?, ?, ?)`,
      [payload.status, payload.requestedBy, payload.taskNo, payload.repairRequestId],
    );
  }

  async insertSPRItemTx(conn: any, payload: { sprId: number; partId: number; quantity: number }) {
    return execTx(
      conn,
      `INSERT INTO spare_part_request_list (spare_part_request_id, part_id, quantity)
       VALUES (?, ?, ?)`,
      [payload.sprId, payload.partId, payload.quantity],
    );
  }

  async updateTaskStatus(taskNo: number, newStatus: string) {
    return this.db.exec(`UPDATE repair_task SET task_status = ? WHERE task_no = ?`, [newStatus, taskNo]);
  }

  async updateTaskStatusTx(conn: any, taskNo: number, newStatus: string) {
    return execTx(conn, `UPDATE repair_task SET task_status = ? WHERE task_no = ?`, [newStatus, taskNo]);
  }

  async selectSPRForUpdateTx(conn: any, id: number): Promise<SPRRow | null> {
    const rows = await queryRowsTx<SPRRow>(
      conn,
      `SELECT spare_part_request_id, status, requested_by, considered_by, task_no, repair_request_id, request_date
       FROM spare_part_request WHERE spare_part_request_id = ? FOR UPDATE`,
      [id],
    );
    return rows[0] ?? null;
  }

  async selectSPRItemsTx(conn: any, id: number): Promise<SPRItemRow[]> {
    return queryRowsTx<SPRItemRow>(
      conn,
      `SELECT spare_part_request_id, part_id, quantity
       FROM spare_part_request_list WHERE spare_part_request_id = ?`,
      [id],
    );
  }

  async selectPartForUpdateTx(conn: any, partId: number): Promise<Pick<PartRow, 'part_id' | 'quantity' | 'available'> | null> {
    const rows = await queryRowsTx<Pick<PartRow, 'part_id' | 'quantity' | 'available'>>(
      conn,
      `SELECT part_id, quantity, available FROM spare_part WHERE part_id = ? FOR UPDATE`,
      [partId],
    );
    return rows[0] ?? null;
  }

  // log ตอนดำเนินการ
  async insertStatusLog(taskNo: number, repairRequestId: number, status: string, note?: string) {
    if(note) {
    return this.db.exec(
      `INSERT INTO status_log (task_no, repair_request_id, status, datetime, note)
       VALUES (?, ?, ?, NOW(), ?)`,
      [taskNo, repairRequestId, status, note],
    );
  }
  return this.db.exec(
      `INSERT INTO status_log (task_no, status, datetime)
       VALUES (?, ?, NOW())`,
      [taskNo, status],
  );
  }

  async insertStatusLogTx(conn: any, taskNo: number, repairRequestId: number, status: string) {
    return queryRowsTx(
      conn,
      `INSERT INTO status_log (task_no, repair_request_id, status, datetime)
       VALUES (?, ?, ?, NOW())`,
      [taskNo, repairRequestId, status],
    );
  }


  async decrementPartQtyTx(conn: any, partId: number, qty: number) {
    return execTx(
      conn,
      `UPDATE spare_part SET quantity = quantity - ? WHERE part_id = ?`,
      [qty, partId],
    );
  }

  async setSPRInProgressTx(conn: any, id: number, by: string) {
    return execTx(
      conn,
      `UPDATE spare_part_request 
      SET status = ?, considered_by = ?
      WHERE spare_part_request_id = ?`,
      [SparePartRequestStatus.IN_PROGRESS, by, id],
    );
  }


  async setSPRPendingTx(conn: any, id: number, by: string) {
    return execTx(
      conn,
      `UPDATE spare_part_request SET status = ?, considered_by = ? WHERE spare_part_request_id = ?`,
      [SparePartRequestStatus.READY, by, id],
    );
  }

  async setSPRDoneTx(conn: any, id: number) {
    return execTx(
      conn,
      `UPDATE spare_part_request SET status = ? WHERE spare_part_request_id = ?`,
      [SparePartRequestStatus.DONE, id],
    );
  }
  async selectSPRByIdTx(conn: any, id: number): Promise<SPRRow | null> {
    const rows = await queryRowsTx<SPRRow>(
      conn,
      `SELECT spare_part_request_id, request_date, status, requested_by, considered_by, task_no, repair_request_id
       FROM spare_part_request WHERE spare_part_request_id = ?`,
      [id],
    );
    return rows[0] ?? null;
  }

  async selectSPRItemsWithPartTx(conn: any, id: number) {
    return queryRowsTx<
      SPRItemRow & { p_part_id?: number; p_part_name?: string; p_unit?: string; p_avail?: 0 | 1; p_qty?: number }
    >(
      conn,
      `SELECT
         l.spare_part_request_id,
         l.part_id,
         l.quantity,
         p.part_id   AS p_part_id,
         p.part_name AS p_part_name,
         p.unit      AS p_unit,
         p.available AS p_avail,
         p.quantity  AS p_qty
       FROM spare_part_request_list l
       LEFT JOIN spare_part p ON p.part_id = l.part_id
       WHERE l.spare_part_request_id = ?`,
      [id],
    );
  }

  async insertPurchaseRequestTx(conn: any, payload: {
    requestedBy: string; status: string; taskNo: number; repairRequestId: number; sparePartRequestId: number;
  }) {
    return execTx(
      conn,
      `INSERT INTO spare_part_purchase
         (requested_by, status, task_no, repair_request_id, remark, spare_part_request_id)
       VALUES (?, ?, ?, ?, NULL, ?)`,
      [payload.requestedBy, payload.status, payload.taskNo, payload.repairRequestId,payload.sparePartRequestId],
    );
  }

  async insertPurchaseRequestItemTx(conn: any, payload: { prId: number; partId: number; quantity: number }) {
    return execTx(
      conn,
      `INSERT INTO spare_part_purchase_list (purchase_request_id, part_id, quantity)
       VALUES (?, ?, ?)`,
      [payload.prId, payload.partId, payload.quantity],
    );
  }

  async selectPRTx(conn: any, prId: number): Promise<PRRow | null> {
    const rows = await queryRowsTx<PRRow>(
      conn,
      `SELECT purchase_request_id, status, task_no, repair_request_id
       FROM spare_part_purchase WHERE purchase_request_id = ?`,
      [prId],
    );
    return rows[0] ?? null;
  }

  async selectPRItemsTx(conn: any, prId: number): Promise<PRItemRow[]> {
    return queryRowsTx<PRItemRow>(
      conn,
      `SELECT purchase_request_id, part_id, quantity
       FROM spare_part_purchase_list WHERE purchase_request_id = ?`,
      [prId],
    );
  }
  async getLastInsertedPurchaseIdTx(conn: any): Promise<number> {
    const rows = await queryRowsTx<{ id: number }>(conn, `SELECT LAST_INSERT_ID() AS id`);
    return rows[0]?.id ?? 0;
  }
}
