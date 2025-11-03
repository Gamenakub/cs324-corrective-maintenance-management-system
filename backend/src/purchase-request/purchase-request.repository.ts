import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';

export type PRRow = {
  purchase_request_id: number;
  requested_by: string;
  request_date: Date;
  status: string;
  rejected_reason: string | null;
  considered_by: string | null;
  task_no: number;
  repair_request_id: number;
  remark: string | null;
  spare_part_request_id: number;
};

export type PRItemRow = {
  purchase_request_id: number;
  part_id: number;
  part_name: string;
  quantity: number;
};

export type PartRow = {
  part_id: number;
  part_name: string;
  unit: string;
  quantity: number;
  available: number;
};

@Injectable()
export class PurchaseRequestRepository {
  constructor(private readonly db: DbService) { }

  async findAll(): Promise<PRRow[]> {
    return this.db.queryRows<PRRow>(
      `SELECT 
      purchase_request_id, 
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
      request_date, 
      status, 
      rejected_reason, 
      task_no, 
      repair_request_id, 
      remark,
      spare_part_request_id
     FROM spare_part_purchase r
     ORDER BY 
     CASE
       WHEN r.status = 'new' THEN 0
       ELSE 1
     END,
     purchase_request_id DESC`
    );
  }

  async findById(id: number): Promise<PRRow | null> {
    const rows = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, 
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
      request_date, 
      status, 
      rejected_reason, 
      task_no, 
      repair_request_id, 
      remark, 
      spare_part_request_id
       FROM spare_part_purchase r
       WHERE purchase_request_id = ? 
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  async findByIdTx(conn: any, id: number): Promise<PRRow | null> {
    const rows = await queryRowsTx<PRRow>(
      conn,
      `SELECT 
      purchase_request_id, 
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
      request_date, 
      status, 
      rejected_reason, 
      task_no, 
      repair_request_id, 
      remark, 
      spare_part_request_id
       FROM spare_part_purchase r
       WHERE purchase_request_id = ? 
       LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  async findByIdForUpdateTx(conn: any, id: number): Promise<PRRow | null> {
    const rows = await queryRowsTx<PRRow>(
      conn,
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, 
              considered_by, task_no, repair_request_id, remark, spare_part_request_id
       FROM spare_part_purchase 
       WHERE purchase_request_id = ? 
       FOR UPDATE`,
      [id],
    );
    return rows[0] ?? null;
  }

  async updateTaskStatus(taskNo: number, newStatus: string) {
    return this.db.exec(`UPDATE repair_task SET task_status = ? WHERE task_no = ?`, [newStatus, taskNo]);
  }

  async updateStatus(id: number, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    if(approvedBy) {
    return this.db.exec(
      `UPDATE spare_part_purchase
         SET status = ?, considered_by = ?, rejected_reason = ?
       WHERE purchase_request_id = ?`,
      [status, approvedBy, rejectedReason ?? null, id],
    );
    } else {
      return this.db.exec(
        `UPDATE spare_part_purchase
           SET status = ?, rejected_reason = ?
         WHERE purchase_request_id = ?`,
        [status, rejectedReason ?? null, id],
      );
    }
  }

  async updateStatusTx(conn: any, id: number, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    return execTx(
      conn,
      `UPDATE spare_part_purchase
         SET status = ?, considered_by = ?, rejected_reason = ?
       WHERE purchase_request_id = ?`,
      [status, approvedBy ?? null, rejectedReason ?? null, id],
    );
  }

  async updateSPRStatus(sparePartRequestId: number, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    if (approvedBy) {
    return this.db.exec(
      `
      UPDATE spare_part_request
      SET status = ? , considered_by = ?, rejected_reason = ?
      WHERE spare_part_request_id = ?
      `,
      [status, approvedBy ?? null, rejectedReason ?? null, sparePartRequestId],
    );
  } else {
      return this.db.exec(
        `
      UPDATE spare_part_request
      SET status = ? , rejected_reason = ?
      WHERE spare_part_request_id = ?
      `,
        [status, rejectedReason ?? null, sparePartRequestId],
      );
    }
  }

  async updateSPRStatusTx(conn: any, sparePartRequestId: number, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    return execTx(
      conn,
      `
      UPDATE spare_part_request
      SET status = ?, considered_by = ?, rejected_reason = ?
      WHERE spare_part_request_id = ?
      `,
      [status, approvedBy ?? null, rejectedReason ?? null, sparePartRequestId],
    );
  }

  async findItemsByPRId(id: number): Promise<PRItemRow[]> {
    return this.db.queryRows<PRItemRow>(
      `SELECT 
        l.part_id,
        (SELECT p.part_name 
         FROM spare_part p 
         WHERE p.part_id = l.part_id 
         LIMIT 1) AS part_name,
        l.quantity
     FROM spare_part_purchase_list l
     WHERE l.purchase_request_id = ?`,
      [id],
    );
  }
  async findItemsByPRIdTx(conn: any, id: number): Promise<PRItemRow[]> {
    return queryRowsTx<PRItemRow>(
      conn,
      `SELECT 
        l.part_id,
        (SELECT p.part_name 
         FROM spare_part p 
         WHERE p.part_id = l.part_id 
         LIMIT 1) AS part_name,
        l.quantity
     FROM spare_part_purchase_list l
     WHERE l.purchase_request_id = ?`,
      [id],
    );
  }

  async incrementPartQtyTx(conn: any, partId: number, inc: number) {
    return execTx(
      conn,
      `UPDATE spare_part
         SET quantity = quantity + ?
       WHERE part_id = ?`,
      [inc, partId],
    );
  }

  async selectPartForUpdateTx(
    conn: any,
    partId: number
  ): Promise<Pick<PartRow, 'part_id' | 'quantity' | 'available'> | null> {
    const rows = await queryRowsTx<Pick<PartRow, 'part_id' | 'quantity' | 'available'>>(
      conn,
      `SELECT part_id, quantity, available FROM spare_part WHERE part_id = ? FOR UPDATE`,
      [partId],
    );
    return rows[0] ?? null;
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

  async findByTaskNo(taskNo: number): Promise<PRRow[]> {
    return this.db.queryRows<PRRow>(
      `SELECT 
      purchase_request_id, 
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
       request_date, 
      status, 
      rejected_reason, 
      task_no, 
      repair_request_id,
      remark, 
      spare_part_request_id
       FROM spare_part_purchase r
       WHERE task_no = ?
       ORDER BY 
       CASE
       WHEN r.status = 'new' THEN 0
       ELSE 1
       END,
       purchase_request_id DESC`,
      [taskNo],
    );
  }

  async findByUserId(userId: number): Promise<PRRow[]> {
    return this.db.queryRows<PRRow>(
      `SELECT 
      purchase_request_id, 
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS considered_by,
       request_date, 
      status, 
      rejected_reason, 
      task_no, 
      repair_request_id,
      remark, 
      spare_part_request_id
       FROM spare_part_purchase r
       WHERE requested_by = ?
       ORDER BY 
       CASE
       WHEN r.status = 'new' THEN 0
       ELSE 1
       END,
       purchase_request_id DESC`,
      [userId],
    );
  }

  async findSPRById(id: number) {
    return this.db.queryRows<any>(
      `SELECT 
        r.spare_part_request_id,
        r.request_date,
        r.status,
       (SELECT u.name FROM user u WHERE u.user_id = r.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = r.considered_by) AS request_to,
        r.task_no,
        r.repair_request_id
     FROM spare_part_request r
     WHERE r.spare_part_request_id = ?
     ORDER BY r.spare_part_request_id DESC
     LIMIT 1`,
      [id],
    );
  }

  async findSPRItems(sprId: number) {
    return this.db.queryRows<any>(
      `SELECT 
        l.part_id,
        (SELECT p.part_name 
         FROM spare_part p 
         WHERE p.part_id = l.part_id 
         LIMIT 1) AS part_name,
        l.quantity
     FROM spare_part_request_list l
     WHERE l.spare_part_request_id = ?`,
      [sprId],
    );
  }

  async addComment(id: number, comment: string) {
    return this.db.exec(
      `UPDATE spare_part_purchase
     SET remark = ?, status = ?
     WHERE purchase_request_id = ?`,
      [comment, PurchaseRequestStatus.WAITING_FOR_APPROVAL, id],
    );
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
          `INSERT INTO status_log (task_no, repair_request_id, status, datetime)
       VALUES (?, ?, ?, NOW())`,
      [taskNo, repairRequestId, status],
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
}
