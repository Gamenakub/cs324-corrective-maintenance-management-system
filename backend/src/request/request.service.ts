import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { RequestRepository, RRRow } from './request.repository';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
  MachineRequest,
} from './dto/request.dto';
import { RequestStatus } from './enum/request.status';
import { MachineRepairStatus } from 'src/machine/enums/machine-status.enum';

type RepairRequest = {
  repairRequestId: number;
  requestedBy: string;
  requestTo: string;
  requestDate: string;
  status: string;
  machine?: MachineRequest;
};

@Injectable()
export class RequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: RequestRepository,
  ) {}

  private formatDate(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private toMachineReqObj = (r: any): MachineRequest => ({
    serialNo: r.serial_no,
    description: r.description ?? null,
    expectedDate:
      r.expected_date instanceof Date
        ? this.formatDate(r.expected_date)
        : String(r.expected_date),
  });

  private toObj = (r: any): RepairRequest => {
    const machine = r.machine ? this.toMachineReqObj(r.machine) : undefined;
    return {
      repairRequestId: r.repair_request_id,
      requestedBy: r.requested_by,
      requestTo: r.request_to,
      requestDate:
        r.request_date instanceof Date ? this.formatDate(r.request_date) : String(r.request_date),
      status: r.status,
      machine,
    };
  };

  async createMany(dto: CreateMaintenanceRequestsDto): Promise<CreateMaintenanceRequestsResponseDto> {
    const inserted: RRRow[] = [];

    await withTx(this.db, async (conn) => {
      for (const r of dto.requests) {
        const serials: string[] = Array.isArray((r as any).serialNos)
          ? (r as any).serialNos.map(String)
          : [String((r as any).serialNo)].filter(Boolean);

        const expectedDate = new Date(r.deadline);
        if (Number.isNaN(+expectedDate)) throw new BadRequestException(`Invalid date: ${r.deadline}`);
        const expectedDateStr = this.formatDate(expectedDate);

        const rrRes = await this.repo.insertRepairRequestTx(conn, {
          requestedBy: String(r.requestedBy),
          requestTo: String(r.requestTo),
        });
        const rrId = rrRes.insertId;

        for (const sn of serials) {
          await this.repo.insertMachineReqTx(conn, {
            serialNo: sn,
            rrId,
            description: String(r.description ?? ''),
            expectedDate: expectedDateStr,
          });
        }

        await this.repo.updateMachinesStatusByRequestTx(conn, rrId, MachineRepairStatus.REPAIRING);

        const row = await this.repo.findByIdTx(conn, rrId);
        if (row) inserted.push(row);
      }
    });

    return { items: inserted.map((rr) => this.toObj(rr)) };
  }

    async getOne(id: number) {
    const conn = await this.db.getConnection();
    try {
      const request = await this.repo.findByIdTx(conn, id);
      if (!request) throw new NotFoundException('Repair request not found');

      // ✅ also fetch related machines
      const machines = await this.db.queryRows(
        `SELECT serial_no, description, expected_date
        FROM Machine_Req_List
        WHERE repair_request_id = ?`,
        [id],
      );

      return {
        ...request,
        machines,
      };
    } finally {
      conn.release();
    }
  }


  async list(params?: { status?: string; machineId?: string; requestedBy?: string }): Promise<RepairRequest[]> {
    const rows = await this.repo.list({ status: params?.status, requestedBy: params?.requestedBy });
    return rows.map((r) => this.toObj(r));
  }

  async acceptRequest(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');
    if (req.status !== RequestStatus.PENDING && req.status !== RequestStatus.REWORK)
      throw new BadRequestException('Only pending requests can be accepted');
    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.ACCEPT);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async completeRequest(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    const agg = await this.repo.getTaskAggregate(repairRequestId);
    if (!agg || agg.total === 0) throw new BadRequestException('This request has no tasks to complete');
    if (agg.pending > 0)
      throw new BadRequestException('All subtasks must be COMPLETE before finishing the request');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.DONE);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async acceptResult(repairRequestId: number): Promise<RepairRequest> {
    return withTx(this.db, async (conn) => {
      const req = await this.repo.findByIdTx(conn, repairRequestId);
      if (!req) throw new NotFoundException('Repair request not found');

      await this.repo.updateRequestStatusTx(conn, repairRequestId, RequestStatus.CLOSE);
      await this.repo.updateMachinesStatusByRequestTx(conn, repairRequestId, MachineRepairStatus.AVAILABLE);

      const updated = await this.repo.findByIdTx(conn, repairRequestId);
      return this.toObj(updated!);
    });
  }

  async rejectResult(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.REWORK);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async getMachineReqByReqId(repairRequestId: number): Promise<MachineRequest[]> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    const rows = await this.repo.findMachineReqByReqId(repairRequestId);
    if (!rows || rows.length === 0)
      throw new NotFoundException('No machine requests found for this request');

    return rows.map(this.toMachineReqObj);
  }
}
