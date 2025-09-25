import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx, } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';
import { RepairTaskStatus } from 'src/repair-task/enums/repair-task-status.enum';
import { RequestStatus } from './enum/request.status';
import { MachineRepairStatus } from 'src/machine/enums/machine-status.enum';

type RepairRequest = {
  repairRequestId: number;
  description: string;
  requestedBy: string;
  requestTo: string;
  deadline: string;
  status: string;
  machine?: {
    serialNo: string;
    name: string;
    description: string | null;
  };
};

type RRRow = {
  repair_request_id: number;
  description: string;
  requested_by: string;
  request_to: string;
  deadline: Date;
  status: string;
  serial_no?: string | null;
};

@Injectable()
export class RequestService {
  constructor(private readonly db: DbService) {}

  private toObj = (r: any): RepairRequest => {
    const machine = r.machine
      ? {
          serialNo: r.machine.serial_no,
          name: r.machine.name,
          description: r.machine.description ?? null,
        }
      : undefined;
    return {
      repairRequestId: r.repair_request_id,
      description: r.description,
      requestedBy: r.requested_by,
      requestTo: r.request_to,
      deadline: r.deadline instanceof Date ? r.deadline.toISOString() : r.deadline,
      status: r.status,
      machine,
    };
  };

  private formatDate(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

async createMany(dto: CreateMaintenanceRequestsDto): Promise<CreateMaintenanceRequestsResponseDto> {
  const inserted: RRRow[] = [];

  await withTx(this.db, async (conn) => {
    for (const r of dto.requests) {
      // validate ว่ามีเครื่องจริง
      const [m] = await queryRowsTx<{ serial_no: string }>(
        conn,
        `SELECT serial_no FROM machine WHERE serial_no = ? LIMIT 1`,
        [String(r.serialNo)],
      );
      if (!m) throw new NotFoundException(`Machine not found: ${r.serialNo}`);

      const deadlineDate = new Date(r.deadline);
      if (Number.isNaN(+deadlineDate)) {
        throw new BadRequestException(`Invalid deadline: ${r.deadline}`);
      }
      const deadlineStr = this.formatDate(deadlineDate);

      const res = await execTx(
        conn,
        `INSERT INTO Repair_Request
           (request_date, requested_by, request_to, status, serial_no, description, deadline)
         VALUES (CURDATE(), ?, ?, 'PENDING', ?, ?, ?)`,
        [String(r.requestedBy), String(r.requestTo), String(r.serialNo), String(r.description), deadlineStr],
      );

      // INSERT Machine_Req_List
      await execTx(
        conn,
        `INSERT INTO Machine_Req_List (serial_no, repair_request_id, description, expected_date)
         VALUES (?, ?, ?, ?)`,
        [String(r.serialNo), res.insertId, String(r.description), deadlineStr],
      );

      // เปลี่ยนสถานะเครื่องจักรเป็น Repairing
      await execTx(
        conn,
        `UPDATE machine m
           JOIN Machine_Req_List l ON l.serial_no = m.serial_no
         SET m.repair_status = ?
         WHERE l.repair_request_id = ?`,
        [MachineRepairStatus.REPAIRING, res.insertId],
      );

      // คืนค่า
      const [row] = await queryRowsTx<RRRow>(
        conn,
        `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
         FROM Repair_Request
         WHERE repair_request_id = ?`,
        [res.insertId],
      );
      inserted.push(row);
    }
  });

  return { items: inserted.map((rr) => this.toObj(rr)) };
}

  async list(params?: { status?: string; machineId?: string; requestedBy?: string }): Promise<RepairRequest[]> {
    const where: string[] = [];
    const p: any[] = [];
    if (params?.status) {
      where.push('rr.status = ?');
      p.push(params.status);
    }
    if (params?.requestedBy !== undefined) {
      where.push('rr.requested_by = ?');
      p.push(params.requestedBy);
    }
    if (params?.machineId) {
      where.push('rr.serial_no = ?');
      p.push(params.machineId);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const rows = await this.db.queryRows<
      RRRow & { m_serial_no?: string; m_name?: string; m_desc?: string | null }
    >(
      `SELECT
         rr.repair_request_id,
         rr.request_date,
         rr.requested_by,
         rr.request_to,
         rr.status,
         rr.serial_no,
         m.serial_no AS m_serial_no,
         m.name      AS m_name,
         m.description AS m_desc
       FROM Repair_Request rr
       LEFT JOIN machine m ON m.serial_no = rr.serial_no
       ${whereSql}
       ORDER BY rr.repair_request_id DESC`,
      p,
    );

    return rows.map((r) =>
      this.toObj({
        ...r,
        machine: r.m_serial_no
          ? { serial_no: r.m_serial_no, name: r.m_name!, description: r.m_desc ?? null }
          : undefined,
      }),
    );
  }

  async acceptRequest(repairRequestId: number): Promise<RepairRequest> {
    const rows = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, request_date, requested_by, request_to, status
       FROM Repair_Request WHERE repair_request_id = ? LIMIT 1`,
      [repairRequestId],
    );
    const req = rows[0];
    if (!req) throw new NotFoundException('Repair request not found');
    if (req.status !== RequestStatus.PENDING && req.status !== RequestStatus.REWORK) throw new BadRequestException('Only pending requests can be accepted');

    await this.db.exec(
      `UPDATE Repair_Request SET status = 'ACCEPTED' WHERE repair_request_id = ?`,
      [repairRequestId],
    );

    const [updated] = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, request_date, requested_by, request_to, status
       FROM Repair_Request WHERE repair_request_id = ?`,
      [repairRequestId],
    );

    return this.toObj(updated);
  }

  async completeRequest(repairRequestId: number): Promise<RepairRequest> {
    // เช็คว่ามี Repair_Request นี้จริงไหม
    const reqRows = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
       FROM Repair_Request
       WHERE repair_request_id = ? LIMIT 1`,
      [repairRequestId],
    );
    const req = reqRows[0];
    if (!req) throw new NotFoundException('Repair request not found');

    // ตรวจว่ามีงานย่อยไหม และทุกงานต้อง COMPLETE
    const [agg] = await this.db.queryRows<{ total: number; pending: number }>(
      `SELECT COUNT(*) AS total,
              SUM(task_status <> 'COMPLETE') AS pending
       FROM Repair_Task
       WHERE repair_request_id = ?`,
      [repairRequestId],
    );

    if (!agg || agg.total === 0) {
      throw new BadRequestException('This request has no tasks to complete');
    }
    if (agg.pending > 0) {
      throw new BadRequestException('All subtasks must be COMPLETE before finishing the request');
    }

    // อัปเดตสถานะของ Repair_Request เป็น COMPLETED
    await this.db.exec(
      `UPDATE Repair_Request
         SET status = ?
       WHERE repair_request_id = ?`,
      [RequestStatus.DONE,repairRequestId],
    );

    // ดึงค่าล่าสุดส่งกลับ
    const [updated] = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
       FROM Repair_Request
       WHERE repair_request_id = ?`,
      [repairRequestId],
    );

    return this.toObj(updated);
  }

  async acceptResult(repairRequestId: number): Promise<RepairRequest> {
    return withTx(this.db, async (conn) => {
      // ตรวจว่ามีคำขอจริง
      const [req] = await queryRowsTx<RRRow>(
        conn,
        `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
        FROM Repair_Request
        WHERE repair_request_id = ? LIMIT 1`,
        [repairRequestId],
      );
      if (!req) throw new NotFoundException('Repair request not found');

      // อัปเดตสถานะคำขอเป็น close
      await execTx(
        conn,
        `UPDATE Repair_Request
          SET status = ?
        WHERE repair_request_id = ?`,
        [RequestStatus.CLOSE, repairRequestId],
      );

      // เปลี่ยนสถานะ machine เป็น available
      await execTx(
        conn,
        `UPDATE machine m
          JOIN Machine_Req_List l ON l.serial_no = m.serial_no
        SET m.repair_status = ?
        WHERE l.repair_request_id = ?`,
        [MachineRepairStatus.AVAILABLE, repairRequestId],
      );

      // คืนค่า
      const [updated] = await queryRowsTx<RRRow>(
        conn,
        `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
        FROM Repair_Request
        WHERE repair_request_id = ?`,
        [repairRequestId],
      );
      return this.toObj(updated);
    });
  }

  async reworkRequest(repairRequestId: number): Promise<RepairRequest> {
    const rows = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
      FROM Repair_Request
      WHERE repair_request_id = ? LIMIT 1`,
      [repairRequestId],
    );
    const req = rows[0];
    if (!req) throw new NotFoundException('Repair request not found');

    await this.db.exec(
      `UPDATE Repair_Request
        SET status = ?
      WHERE repair_request_id = ?`,
      [RequestStatus.REWORK, repairRequestId],
    );

    const [updated] = await this.db.queryRows<RRRow>(
      `SELECT repair_request_id, description, requested_by, request_to, deadline, status, serial_no
      FROM Repair_Request
      WHERE repair_request_id = ?`,
      [repairRequestId],
    );
    return this.toObj(updated);
  }

}
