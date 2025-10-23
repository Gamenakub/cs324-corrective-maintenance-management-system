import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { queryRowsTx, execTx } from '../db/tx-helper';

export type RRRow = {
  repair_request_id: number;
  description: string;
  requested_by: string;
  request_to: string;
  deadline: Date;
  status: string;
  serial_no?: string | null;
};

// repository = ที่รวม SQL ทั้งหมด ให้อยู่ที่เดียว
@Injectable()
export class RequestRepository {
  constructor(private readonly db: DbService) {}

  // ดึงคำขอเดี่ยว
  async findById(id: number): Promise<RRRow | null> {
    const rows = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, request_date, requested_by, request_to, status
       FROM Repair_Request WHERE repair_request_id = ? LIMIT 1`,
      [id],
    );
    return rows[0] ?? null;
  }

async findDetail(id: number) {
  const rows = await this.db.queryRows<any>(
    `SELECT 
        rr.repair_request_id,
        rr.request_date,
        rr.requested_by,
        rr.request_to,
        rr.status,
        mrl.serial_no,
        mrl.description AS req_description,
        mrl.expected_date,
        mc.machine_name,
        mc.machine_status,
        mc.repair_status,
        mc.machine_type,
        mc.description AS machine_description
     FROM Repair_Request rr
     LEFT JOIN Machine_Req_List mrl 
       ON rr.repair_request_id = mrl.repair_request_id
     LEFT JOIN Machine mc 
       ON mrl.serial_no = mc.serial_no
     WHERE rr.repair_request_id = ?`,
    [id],
  );
  return rows;
}

  // ดึงคำขอเดี่ยว (tx)
  async findByIdTx(conn: any, id: number): Promise<RRRow | null> {
    const rows = await queryRowsTx<RRRow>(
      conn,
      `SELECT repair_request_id, requested_by, request_to, status
       FROM Repair_Request WHERE repair_request_id = ?`,
      [id],
    );
    return rows[0] ?? null;
  }

  // สร้าง Repair_Request 1 request
  async insertRepairRequestTx(conn: any, payload: { requestedBy: string; requestTo: string, status }) {
    return execTx(
      conn,
      `INSERT INTO Repair_Request (request_date, requested_by, request_to, status)
       VALUES (CURDATE(), ?, ?, ?)`,
      [payload.requestedBy, payload.requestTo, payload.status],
    );
  }

  async findMachineReqByReqId(id: number) {
    const rows = await this.db.queryRows<RRRow>(
      `SELECT serial_no, description, expected_date
       FROM Machine_Req_List WHERE repair_request_id = ?`,
      [id],
    );
    return rows;
  }

  // ใส่รายการเครื่องในคำขอ (Machine_Req_List)
  async insertMachineReqTx(conn: any, payload: { serialNo: string; rrId: number; description: string; expectedDate: string }) {
    return execTx(
      conn,
      `INSERT INTO Machine_Req_List (serial_no, repair_request_id, description, expected_date)
       VALUES (?, ?, ?, ?)`,
      [payload.serialNo, payload.rrId, payload.description, payload.expectedDate],
    );
  }

  // เช็คว่ามี serial number ตามที่ส่งมาไหม
  async findMachinesBySerialsTx(conn: any, serials: string[]) {
    if (!serials.length) return [];
    const placeholders = serials.map(() => '?').join(',');
    return queryRowsTx<{ serial_no: string }>(
      conn,
      `SELECT serial_no FROM machine WHERE serial_no IN (${placeholders})`,
      serials,
    );
  }

  // อัปเดตสถานะเครื่องทั้งหมดที่อยู่ในคำขอ
  async updateMachinesStatusByRequestTx(conn: any, rrId: number, newStatus: string) {
    return execTx(
      conn,
      `UPDATE Machine m
         JOIN Machine_Req_List l ON l.serial_no = m.serial_no
       SET m.repair_status = ?
       WHERE l.repair_request_id = ?`,
      [newStatus, rrId],
    );
  }

  // ดึงรายการ Repair_Request ทั้งหมด
  async list() {
    const where: string[] = [];
    const p: any[] = [];
    // if (params?.status) {
    //   where.push('rr.status = ?');
    //   p.push(params.status);
    // }
    // if (params?.requestedBy !== undefined) {
    //   where.push('rr.requested_by = ?');
    //   p.push(params.requestedBy);
    // }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    return this.db.queryRows<RRRow>(
      `SELECT repair_request_id, request_date, requested_by, request_to, status
       FROM Repair_Request
       ${whereSql}
       ORDER BY repair_request_id ASC`,
      p,
    );
  }

  // อัปเดตสถานะคำขอ
  async updateRequestStatus(id: number, status: string) {
    return this.db.exec(
      `UPDATE Repair_Request SET status = ? WHERE repair_request_id = ?`,
      [status, id],
    );
  }

  // อัปเดตสถานะคำขอ (tx)
  async updateRequestStatusTx(conn: any, id: number, status: string) {
    return execTx(
      conn,
      `UPDATE Repair_Request SET status = ? WHERE repair_request_id = ?`,
      [status, id],
    );
  }

  // สรุปสถานะงานย่อยของคำขอ
  async getTaskAggregate(repairRequestId: number): Promise<{ total: number; pending: number } | null> {
    const rows = await this.db.queryRows<{ total: number; pending: number }>(
      `SELECT COUNT(*) AS total,
              SUM(task_status <> 'COMPLETE') AS pending
       FROM Repair_Task
       WHERE repair_request_id = ?`,
      [repairRequestId],
    );
    return rows[0] ?? null;
  }
}
