import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { RequestRepository, RRRow } from './repair-request.repository';
import {
  CreateRepairRequestsDto,
} from './dto/create-repair-request.dto';

import { RepairRequestMachineDto } from './dto/repair-request-machine.dto';

import { RepairRequestResponseDto } from './dto/repair-request-response.dto'

import { RequestStatus } from './enum/repair-request.status';
import { MachineRepairStatus } from 'src/machine/enums/machine-status.enum';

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

private toMachineReqObj = (r: any): RepairRequestMachineDto => {
  const rawDate = r.expected_date ?? r.expectedDate ?? null;

  return {
    serialNo: r.serial_no ?? r.serialNo ?? null,
    description: r.req_description ?? r.description ?? null,
    expectedDate: 
    rawDate instanceof Date
        ? this.formatDate(rawDate)
        : this.formatDate(new Date(rawDate)),
    machineName: r.machine_name ?? r.machineName ?? null,
    machineStatus: r.machine_status ?? r.machineStatus ?? null,
    repairStatus: r.repair_status ?? r.repairStatus ?? null,
    machineType: r.machine_type ?? r.machineType ?? null,
    machineDescription: r.machine_description ?? r.machineDescription ?? null,
  };
};

private toObj = (r: any): RepairRequestResponseDto => {
  const machines = Array.isArray(r.machine)
    ? r.machine.map(this.toMachineReqObj)
    : r.machine
    ? [this.toMachineReqObj(r.machine)]
    : [];

  return {
    repairRequestId: r.repair_request_id,
    requestedBy: r.requested_by,
    requestTo: r.request_to,
    requestDate:
      r.request_date instanceof Date
        ? this.formatDate(r.request_date)
        : String(r.request_date),
    status: r.status,
    machine: machines,
  };
};

async createRepairRequest(dto: CreateRepairRequestsDto): Promise<RepairRequestResponseDto[]> {
  const inserted: RRRow[] = [];

  await withTx(this.db, async (conn) => {
    if (!dto.requests?.length) {
      throw new BadRequestException('No machine requests provided');
    }

    const base = dto.requests[0];
    const rrRes = await this.repo.insertRepairRequestTx(conn, {
      requestedBy: String(base.requestedBy),
      requestTo: String(base.requestTo),
      status: RequestStatus.NEW
    });
    const rrId = rrRes.insertId;

    for (const r of dto.requests) {
      const serialNo = String(r.serialNo);
      const expectedDate = new Date(r.deadline);
      if (Number.isNaN(+expectedDate)) {
        throw new BadRequestException(`Invalid date: ${r.deadline}`);
      }
      const expectedDateStr = this.formatDate(expectedDate);

      await this.repo.insertMachineReqTx(conn, {
        serialNo,
        rrId,
        description: String(r.description ?? ''),
        expectedDate: expectedDateStr,
      });
    }

    await this.repo.updateMachinesStatusByRequestTx(conn, rrId, MachineRepairStatus.REPAIRING);

    const row = await this.repo.findByIdTx(conn, rrId);
    if (row) inserted.push(row);
  });

  return inserted.map((rr) => this.toObj(rr));
}

  async list(): Promise<RepairRequestResponseDto[]> {
    const rows = await this.repo.list();
    return rows.map((r) => this.toObj(r));
  }

async getDetail(id: number) {
  const rows = await this.repo.findDetail(id);
  if (!rows || rows.length === 0) {
    throw new NotFoundException('Repair request not found');
  }

  const base = rows[0];
  const machines = rows
    .filter(r => r.serial_no)
    .map(r => this.toMachineReqObj(r));

    return this.toObj({
    ...base,
    machine: machines,
  });
}

  async acceptRequest(repairRequestId: number): Promise<RepairRequestResponseDto> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');
    if (req.status !== RequestStatus.NEW && req.status !== RequestStatus.REWORK)
      throw new BadRequestException('Only pending requests can be accepted');
    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.ACCEPT);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async completeRequest(repairRequestId: number): Promise<RepairRequestResponseDto> {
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

  async acceptResult(repairRequestId: number): Promise<RepairRequestResponseDto> {
    return withTx(this.db, async (conn) => {
      const req = await this.repo.findByIdTx(conn, repairRequestId);
      if (!req) throw new NotFoundException('Repair request not found');

      await this.repo.updateRequestStatusTx(conn, repairRequestId, RequestStatus.CLOSE);
      await this.repo.updateMachinesStatusByRequestTx(conn, repairRequestId, MachineRepairStatus.AVAILABLE);

      const updated = await this.repo.findByIdTx(conn, repairRequestId);
      return this.toObj(updated!);
    });
  }

  async rejectResult(repairRequestId: number): Promise<RepairRequestResponseDto> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.REWORK);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async getMachineReqByReqId(repairRequestId: number): Promise<RepairRequestMachineDto[]> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    const rows = await this.repo.findMachineReqByReqId(repairRequestId);
    if (!rows || rows.length === 0)
      throw new NotFoundException('No machine requests found for this request');

    return rows.map(this.toMachineReqObj);
  }
}
