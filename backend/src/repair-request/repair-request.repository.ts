import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';
import { RepairTaskStatus } from 'src/repair-task/enums/repair-task-status.enum';

export type RRRow = {
  repair_request_id: number;
  description: string;
  requested_by: string;
  request_to: string;
  deadline: Date;
  status: string;
  machine_id?: number | null;
};

@Injectable()
export class RequestRepository {
  constructor(private readonly db: DbService) {}

  async findById(id: number): Promise<RRRow | null> {
    const rows = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, request_date, requested_by, request_to, status
       FROM repair_request WHERE repair_request_id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

  async findDetail(id: number) {
    const rows = await this.db.queryRows<any>(
      `SELECT 
          rr.repair_request_id,
          rr.request_date,
       (SELECT u.name FROM user u WHERE u.user_id = rr.requested_by) AS requested_by,
       (SELECT u.name FROM user u WHERE u.user_id = rr.request_to) AS request_to,
          rr.status,
          mrl.machine_id,
          mrl.description AS req_description,
          mrl.expected_date,
          mc.machine_name,
          mc.machine_status,
          mt.machine_type,
          mt.description AS machine_description
       FROM repair_request rr
       LEFT JOIN machine_req_list mrl 
         ON rr.repair_request_id = mrl.repair_request_id
       LEFT JOIN machine mc 
         ON mrl.machine_id = mc.machine_id
       LEFT JOIN machine_type mt 
         ON mc.machine_type_id = mt.machine_type_id
       WHERE rr.repair_request_id = ?`,
      [id],
    );
    console.log(Object.keys(rows[0]));
    return rows;
  }

  async findByIdTx(conn: any, id: number): Promise<RRRow | null> {
    const rows = await queryRowsTx<RRRow>(
      conn,
      `SELECT repair_request_id, requested_by, request_to, status
       FROM repair_request WHERE repair_request_id = ?`,
      [id],
    );
    return rows[0] ?? null;
  }

  async insertRepairRequestTx(conn: any, payload: { requestedBy: string; requestTo: string; status: string }) {
    return execTx(
      conn,
      `INSERT INTO repair_request (request_date, requested_by, request_to, status)
       VALUES (CURDATE(), ?, ?, ?)`,
      [payload.requestedBy, payload.requestTo, payload.status],
    );
  }

  async findMachineReqByReqId(id: number) {
    const rows = await this.db.queryRows<any>(
      `SELECT machine_id, description, expected_date
       FROM machine_req_list WHERE repair_request_id = ?`,
      [id],
    );
    return rows;
  }

  async insertMachineReqTx(conn: any, payload: { machineId: number; rrId: number; description: string; expectedDate: string }) {
    return execTx(
      conn,
      `INSERT INTO machine_req_list (machine_id, repair_request_id, description, expected_date)
       VALUES (?, ?, ?, ?)`,
      [payload.machineId, payload.rrId, payload.description, payload.expectedDate],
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

  async findMachinesByIdsTx(conn: any, ids: number[]) {
    if (!ids.length) return [];
    const placeholders = ids.map(() => '?').join(',');
    return queryRowsTx<{ machine_id: number }>(
      conn,
      `SELECT machine_id FROM machine WHERE machine_id IN (${placeholders})`,
      ids,
    );
  }

  async updateMachinesStatusByRequest(repairRequestId: number, status: string) {
    return this.db.exec(
  `
  UPDATE machine
  SET machine_status = ?
  WHERE machine_id IN (
    SELECT machine_id
    FROM machine_req_list
    WHERE repair_request_id = ?
  )
  `,
  [status, repairRequestId],
    );
  }

  async updateMachinesStatusByRequestTx(conn: any, repairRequestId: number, status: string) {
    return execTx(
      conn,
  `
  UPDATE machine
  SET machine_status = ?
  WHERE machine_id IN (
    SELECT machine_id
    FROM machine_req_list
    WHERE repair_request_id = ?
  )
  `,
  [status, repairRequestId],
    );
  }

async findAll(status?: string) {
  if (status) {
    return this.db.queryRows<RRRow>(
      `SELECT 
  repair_request_id, 
  request_date, 
  (SELECT u.name FROM user u WHERE u.user_id = rr.requested_by) AS requested_by,
  (SELECT u.name FROM user u WHERE u.user_id = rr.request_to) AS request_to,
  status
FROM repair_request rr
WHERE status = ?
ORDER BY repair_request_id DESC;`,
      [status],
    );
  }

  return this.db.queryRows<RRRow>(
    `SELECT 
  repair_request_id, 
  request_date, 
  (SELECT u.name FROM user u WHERE u.user_id = rr.requested_by) AS requested_by,
  (SELECT u.name FROM user u WHERE u.user_id = rr.request_to) AS request_to,
  status
FROM repair_request rr
ORDER BY 
  CASE 
    WHEN status = 'new' THEN 0 
    ELSE 1 
  END,
  repair_request_id DESC;`,
  );
}

  async updateRequestStatus(id: number, status: string) {
    return this.db.exec(
      `UPDATE repair_request SET status = ? WHERE repair_request_id = ?`,
      [status, id],
    );
  }

  async updateRequestStatusTx(conn: any, id: number, status: string) {
    return execTx(
      conn,
      `UPDATE repair_request SET status = ? WHERE repair_request_id = ?`,
      [status, id],
    );
  }

  async getTaskAggregate(repairRequestId: number): Promise<{ total: number; pending: number } | null> {
    const rows = await this.db.queryRows<{ total: number; pending: number }>(
      `SELECT COUNT(*) AS total,
              SUM(task_status <> ?) AS pending
       FROM repair_task
       WHERE repair_request_id = ?`,
      [RepairTaskStatus.DONE,repairRequestId],
    );
    return rows[0] ?? null;
  }

  async updateTaskStatusByTaskNosTx(
    conn: any,
    repairRequestId: number,
    taskNos: number[],
    status: string,
  ) {
    if (!taskNos?.length) return;

    const placeholders = taskNos.map(() => '?').join(',');
    return execTx(
      conn,
      `
      UPDATE repair_task
      SET task_status = ?
      WHERE task_no IN (${placeholders})
        AND repair_request_id = ?
      `,
      [status, ...taskNos, repairRequestId],
    );
  }

  async completeRepairRequestTx(
    conn: any,
    repairRequestId: number,
    completed: number[],
    notCompleted: number[],
    newStatus: string,
  ) {
    if (completed?.length)
      await this.updateTaskStatusByTaskNosTx(
        conn,
        repairRequestId,
        completed,
        RepairTaskStatus.COMPLETED,
      );

    if (notCompleted?.length)
      await this.updateTaskStatusByTaskNosTx(
        conn,
        repairRequestId,
        notCompleted,
        RepairTaskStatus.INCOMPLETED,
      );

    await this.updateRequestStatusTx(conn, repairRequestId, newStatus);
  }

}

