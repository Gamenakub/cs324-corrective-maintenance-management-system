import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx, } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';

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
        const res = await execTx(
          conn,
          `INSERT INTO Repair_Request (request_date, requested_by, request_to, status)
           VALUES (CURDATE(), ?, ?, 'PENDING')`,
          [String(r.requestedBy), String(r.requestTo)],
        );
        const [row] = await queryRowsTx<RRRow>(
          conn,
          `SELECT repair_request_id, request_date, requested_by, request_to, status
           FROM Repair_Request WHERE repair_request_id = ?`,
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
    if (req.status !== 'PENDING') throw new BadRequestException('Only pending requests can be accepted');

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
}
