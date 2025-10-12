import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';

export type TaskRow = {
  task_no: number;
  repair_request_id: number;
  technician_id: string;
  task_status: string;
  start_date: Date | null;
  end_date: Date | null;
};

@Injectable()
export class RepairTaskRepository {
  constructor(private readonly db: DbService) {}

  // เช็คว่า Repair_Request มีจริงไหม
  async existsRequest(id: number): Promise<boolean> {
    const rows = await this.db.queryRows<{ repair_request_id: number }>(
      `SELECT repair_request_id FROM Repair_Request WHERE repair_request_id = ? LIMIT 1`,
      [id],
    );
    return !!rows[0];
  }

  // หาข้อมูลช่างเป็นชุด
  async findUsersByIdsTx(conn: any, ids: string[]) {
    if (!ids.length) return [];
    const placeholders = ids.map(() => '?').join(',');
    return queryRowsTx<{ user_id: string; role: string; status: string }>(
      conn,
      `SELECT user_id, role, status FROM User WHERE user_id IN (${placeholders})`,
      ids,
    );
  }

  // สร้าง task ต่อรายการ
  async insertTaskTx(conn: any, payload: {
    repairRequestId: number; technicianId: string; status: string; startDate: Date; // end_date = NULL
  }) {
    return execTx(
      conn,
      `INSERT INTO Repair_Task
         (repair_request_id, technician_id, task_status, start_date, end_date)
       VALUES (?, ?, ?, ?, NULL)`,
      [payload.repairRequestId, payload.technicianId, payload.status, payload.startDate],
    );
  }

  // ตั้งสถานะคำขอเป็น assigned
  async setRequestAssignedTx(conn: any, id: number) {
    return execTx(
      conn,
      `UPDATE Repair_Request SET status = 'assigned' WHERE repair_request_id = ?`,
      [id],
    );
  }

  // ดึง task ทั้งหมดของคำขอ
  async findTasksByRequestTx(conn: any, id: number): Promise<TaskRow[]> {
    return queryRowsTx<TaskRow>(
      conn,
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task
       WHERE repair_request_id = ?
       ORDER BY task_no ASC`,
      [id],
    );
  }

  // ดึง task เดี่ยว
  async findTaskLite(taskNo: number): Promise<Pick<TaskRow, 'task_no'|'technician_id'|'task_status'> | null> {
    const rows = await this.db.queryRows<Pick<TaskRow, 'task_no'|'technician_id'|'task_status'>>(
      `SELECT task_no, technician_id, task_status
       FROM Repair_Task WHERE task_no = ? LIMIT 1`,
      [taskNo],
    );
    return rows[0] ?? null;
  }

  // อัปเดตสถานะ/เวลาเริ่ม
  async setInProgress(taskNo: number, now = true) {
    return this.db.exec(
      `UPDATE Repair_Task SET task_status = ?, start_date = ${now ? 'NOW()' : 'start_date'}
       WHERE task_no = ?`,
      ['IN_PROGRESS', taskNo],
    );
  }

  // อัปเดตฟิลด์สถานะ
  async updateStatus(taskNo: number, sets: string[], params: any[]) {
    return this.db.exec(
      `UPDATE Repair_Task SET ${sets.join(', ')} WHERE task_no = ?`,
      [...params, taskNo],
    );
  }

  // log ตอน COMPLETE
  async insertStatusLog(taskNo: number, repairRequestId: number, status: string) {
    return this.db.exec(
      `INSERT INTO Status_Log (task_no, repair_request_id, status, datetime)
       VALUES (?, ?, ?, NOW())`,
      [taskNo, repairRequestId, status],
    );
  }

  // ดึง task เดี่ยวแบบเต็ม
  async findTask(taskNo: number): Promise<TaskRow | null> {
    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task WHERE task_no = ?`,
      [taskNo],
    );
    return rows[0] ?? null;
  }

  // รายการงานตามคำขอ
  async listByRequest(repairRequestId: number): Promise<TaskRow[]> {
    return this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task
       WHERE repair_request_id = ?
       ORDER BY task_no ASC`,
      [repairRequestId],
    );
  }

  // งานของช่าง (มีตัวกรองสถานะ)
  async myTasks(technicianUserId: string, status?: string): Promise<TaskRow[]> {
    const where = status
      ? `WHERE technician_id = ? AND task_status = ?`
      : `WHERE technician_id = ?`;
    const params = status ? [technicianUserId, status] : [technicianUserId];
    return this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task
       ${where}
       ORDER BY task_status ASC, task_no ASC`,
      params,
    );
  }
}
