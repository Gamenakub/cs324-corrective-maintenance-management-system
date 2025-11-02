import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';
import { RepairTaskStatus } from './enums/repair-task-status.enum';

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
  constructor(private readonly db: DbService) { }

  // เช็คว่า repair_request มีจริงไหม
  async existsRequest(id: number): Promise<boolean> {
    const rows = await this.db.queryRows<{ repair_request_id: number }>(
      `SELECT repair_request_id FROM repair_request WHERE repair_request_id = ? LIMIT 1`,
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
      `SELECT user_id, role, status FROM user WHERE user_id IN (${placeholders})`,
      ids,
    );
  }

  // สร้าง task ต่อรายการ
  async insertTaskTx(
    conn: any,
    payload: {
      repairRequestId: number;
      technicianId: string;
      status: string;
    },
  ) {
    return execTx(
      conn,
      `INSERT INTO repair_task
         (repair_request_id, technician_id, task_status, start_date, end_date)
       VALUES (?, ?, ?, NULL, NULL)`,
      [payload.repairRequestId, payload.technicianId, payload.status],
    );
  }

  // ดึง task ทั้งหมดของคำขอ
  async findTasksByRequestTx(conn: any, id: number): Promise<TaskRow[]> {
    return queryRowsTx<TaskRow>(
      conn,
      `SELECT task_no, 
      repair_request_id, 
      (SELECT u.name FROM user u WHERE u.user_id = r.technician_id) AS technician,
      task_status, 
      start_date, 
      end_date
       FROM repair_task r
       WHERE repair_request_id = ?
       ORDER BY task_no ASC`,
      [id],
    );
  }

  // อัปเดตสถานะ/เวลาเริ่ม
  async setInProgress(taskNo: number, now = true) {
    return this.db.exec(
      `UPDATE repair_task SET task_status = ?, start_date = ${now ? 'NOW()' : 'start_date'}
       WHERE task_no = ?`,
      [RepairTaskStatus.IN_PROGRESS, taskNo],
    );
  }

  // อัปเดตฟิลด์สถานะ
  async updateStatus(taskNo: number, sets: string[], params: any[]) {
    return this.db.exec(
      `UPDATE repair_task SET ${sets.join(', ')} WHERE task_no = ?`,
      [...params, taskNo],
    );
  }

  async completeTask(taskNo: number, remark?: string) {
    if (remark) {
    return this.db.exec(
      `UPDATE repair_task SET remark = ?, task_status = ?, end_date = NOW() WHERE task_no = ?`,
      [remark, RepairTaskStatus.DONE, taskNo]
    );
  }
    return this.db.exec(
      `UPDATE repair_task SET task_status = ?, end_date = NOW() WHERE task_no = ?`,
      [RepairTaskStatus.DONE, taskNo]
    );
  }

  // log ตอนดำเนินการ
  async insertStatusLog(taskNo: number, repairRequestId: number, status: string) {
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

  // ดึง task เดี่ยวแบบเต็ม
  async findTask(taskNo: number): Promise<TaskRow | null> {
    const rows = await this.db.queryRows<TaskRow>(
      `
      SELECT
        task_no,
        repair_request_id,
        technician_id,
        task_status,
        start_date,
        end_date
      FROM repair_task
      WHERE task_no = ?
      `,
      [taskNo],
    );
    return rows[0] ?? null;
  }

  // รายการงานตามคำขอ
  async listByRequest(repairRequestId: number): Promise<TaskRow[]> {
    return this.db.queryRows<TaskRow>(
          `SELECT 
        rt.task_no,
        rt.repair_request_id,
(SELECT u.name FROM user u WHERE u.user_id = rt.technician_id) AS technician,
        rt.task_status,
        rt.start_date,
        rt.end_date,
        rt.remark,
        mtl.machine_id,
        mtl.description AS req_description,
        mtl.expected_date,
        mc.machine_type_id,
        mc.serial_no,
        mc.machine_name
     FROM repair_task rt
     LEFT JOIN machine_task_list mtl 
       ON rt.task_no = mtl.task_no 
       AND rt.repair_request_id = mtl.repair_request_id
     LEFT JOIN machine mc 
       ON mtl.machine_id = mc.machine_id
     WHERE rt.repair_request_id = ?
     ORDER BY
      CASE
       WHEN rt.task_status = 'new' THEN 0
       ELSE 1
     END,
     rt.task_no DESC`,
    [repairRequestId],
  );
  }

  // งานของช่าง (มีตัวกรองสถานะ)
async myTasks(technicianUserId: string, status?: string): Promise<any[]> {
  const where = status
    ? `WHERE rt.technician_id = ? AND rt.task_status = ?`
    : `WHERE rt.technician_id = ?`;
  const params = status ? [technicianUserId, status] : [technicianUserId];

  return this.db.queryRows<any>(
    `SELECT 
        rt.task_no,
        rt.repair_request_id,
(SELECT u.name FROM user u WHERE u.user_id = rt.technician_id) AS technician,
        rt.task_status,
        rt.start_date,
        rt.end_date,
        rt.remark,
        mtl.machine_id,
        mtl.description AS req_description,
        mtl.expected_date,
        mc.machine_type_id,
        mc.serial_no,
        mc.machine_name
     FROM repair_task rt
     LEFT JOIN machine_task_list mtl 
       ON rt.task_no = mtl.task_no 
       AND rt.repair_request_id = mtl.repair_request_id
     LEFT JOIN machine mc 
       ON mtl.machine_id = mc.machine_id
     ${where}
     ORDER BY 
     CASE
       WHEN rt.task_status = 'new' THEN 0
       ELSE 1
     END,
     rt.task_no DESC`,
    params,
  );
}

async findTaskByTaskNo(taskNo: number): Promise<any[]> {
  const rows = await this.db.queryRows<any>(
    `SELECT 
        rt.task_no,
        rt.repair_request_id,
(SELECT u.name FROM user u WHERE u.user_id = rt.technician_id) AS technician,
        rt.task_status,
        rt.start_date,
        rt.end_date,
        rt.remark,
        mtl.machine_id,
        mtl.description AS req_description,
        mtl.expected_date,
        mc.machine_type_id,
        mc.serial_no,
        mc.machine_name
     FROM repair_task rt
     LEFT JOIN machine_task_list mtl 
       ON rt.task_no = mtl.task_no 
       AND rt.repair_request_id = mtl.repair_request_id
     LEFT JOIN machine mc 
       ON mtl.machine_id = mc.machine_id
     WHERE rt.task_no = ?
     ORDER BY rt.task_no ASC`,
    [taskNo],
  );
  return rows[0];
}


  async insertMachineTaskListTx(
    conn: any,
    payload: {
      machineId: number;
      repairRequestId: number;
      taskNo: number;
      description?: string;
      expectedDate?: Date | null;
    },
  ) {
    return execTx(
      conn,
      `INSERT INTO machine_task_list
      (machine_id, repair_request_id, task_no, description, expected_date)
     VALUES (?, ?, ?, ?, ?)`,
      [
        payload.machineId,
        payload.repairRequestId,
        payload.taskNo,
        payload.description ?? null,
        payload.expectedDate ?? null,
      ],
    );
  }

  async getLastInsertIdTx(conn: any): Promise<number> {
    const rows = await queryRowsTx<{ id: number }>(
      conn,
      'SELECT LAST_INSERT_ID() AS id',
    );
    return rows[0]?.id ?? 0;
  }
}

