import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';

// โครงสร้างแถวจาก DB
export type PRRow = {
  purchase_request_id: string;
  requested_by: string;
  request_date: Date;
  status: string;
  rejected_reason: string | null;
  approved_by: string | null;
  task_no: number | null;
  repair_request_id: number | null;
  comment: string | null;
};

export type PRItemRow = {
  purchase_request_id: string;
  part_id: string;
  quantity: number;
};

export type PartRow = {
  part_id: string;
  part_name: string;
  unit: string;
  quantity: number;
  available: 0 | 1;
};

@Injectable()
export class PurchaseRequestRepository {
  constructor(private readonly db: DbService) {}

  //  PR: one 
  async findById(id: string): Promise<PRRow | null> {
    const rows = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  // แบบใช้ใน Transaction
  async findByIdTx(conn: any, id: string): Promise<PRRow | null> {
    const rows = await queryRowsTx<PRRow>(
      conn,
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  // lock แถวเพื่อกันชนกันตอนรับของ
  async findByIdForUpdateTx(conn: any, id: string): Promise<PRRow | null> {
    const rows = await queryRowsTx<PRRow>(
      conn,
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ? FOR UPDATE`,
      [id],
    );
    return rows[0] ?? null;
  }

  // status/update 
  async updateStatus(id: string, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    return this.db.exec(
      `UPDATE Spare_Part_Purchase
         SET status = ?, approved_by = ?, rejected_reason = ?
       WHERE purchase_request_id = ?`,
      [status, approvedBy ?? null, rejectedReason ?? null, id],
    );
  }

  async updateStatusTx(conn: any, id: string, status: string, approvedBy?: string | null, rejectedReason?: string | null) {
    return execTx(
      conn,
      `UPDATE Spare_Part_Purchase
         SET status = ?, approved_by = ?, rejected_reason = ?
       WHERE purchase_request_id = ?`,
      [status, approvedBy ?? null, rejectedReason ?? null, id],
    );
  }

  // PR items 
  async findItemsByPRId(id: string): Promise<PRItemRow[]> {
    return this.db.queryRows<PRItemRow>(
      `SELECT purchase_request_id, part_id, quantity
       FROM Spare_Part_Purchase_List
       WHERE purchase_request_id = ?`,
      [id],
    );
  }

  async findItemsByPRIdTx(conn: any, id: string): Promise<PRItemRow[]> {
    return queryRowsTx<PRItemRow>(
      conn,
      `SELECT purchase_request_id, part_id, quantity
       FROM Spare_Part_Purchase_List
       WHERE purchase_request_id = ?`,
      [id],
    );
  }

  async findItemsByPRIds(ids: string[]): Promise<PRItemRow[]> {
    if (!ids.length) return [];
    const placeholders = ids.map(() => '?').join(',');
    return this.db.queryRows<PRItemRow>(
      `SELECT purchase_request_id, part_id, quantity
       FROM Spare_Part_Purchase_List
       WHERE purchase_request_id IN (${placeholders})`,
      ids,
    );
  }

  // Spare parts 
  async findPartsByIds(partIds: string[]): Promise<PartRow[]> {
    if (!partIds.length) return [];
    const placeholders = partIds.map(() => '?').join(',');
    return this.db.queryRows<PartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       WHERE part_id IN (${placeholders})`,
      partIds,
    );
  }

  async incrementPartQtyTx(conn: any, partId: string, inc: number) {
    return execTx(
      conn,
      `UPDATE Spare_Part
         SET quantity = quantity + ?
       WHERE part_id = ?`,
      [inc, partId],
    );
  }

  // listing / queries 
  async findByTaskNo(taskNo: number): Promise<PRRow[]> {
    return this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase
       WHERE task_no = ?
       ORDER BY purchase_request_id DESC`,
      [taskNo],
    );
  }
}
