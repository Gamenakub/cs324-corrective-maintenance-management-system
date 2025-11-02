import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { RequestRepository, RRRow } from './repair-request.repository';
import { CreateRepairRequestsDto } from './dto/create-repair-request.dto';
import { RepairRequestMachineDto } from './dto/repair-request-machine.dto';
import { RepairRequestResponseDto } from './dto/repair-request-response.dto';
import { RequestStatus } from './enum/repair-request.status';
import { MachineStatus } from 'src/machine/enums/machine-status.enum';

@Injectable()
export class RequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: RequestRepository,
  ) { }

  private formatDate(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private toMachineReqObj = (r: any): RepairRequestMachineDto => ({
    machineId: r.machine_id ?? null,
    serialNo: r.serial_no ?? null,
    description: r.req_description ?? r.description ?? null,
    expectedDate: r.expected_date
      ? new Date(r.expected_date).toISOString()
      : null,
    machineName: r.machine_name ?? null,
    machineStatus: r.machine_status ?? null,
    machineType: r.machine_type ?? null,
    machineDescription: r.machine_description ?? null,
  });

  private toObj = (r: any): RepairRequestResponseDto => ({
    repairRequestId: r.repair_request_id,
    requestedBy: r.requested_by,
    requestTo: r.request_to,
    requestDate:
      r.request_date instanceof Date
        ? this.formatDate(r.request_date)
        : String(r.request_date),
    status: r.status,
    machine: Array.isArray(r.machine) ? r.machine : [],
  });

  async createRepairRequest(dto: CreateRepairRequestsDto): Promise<RepairRequestResponseDto[]> {
    const inserted: RRRow[] = [];

    await withTx(this.db, async (conn) => {
      if (!dto.requests?.length) {
        throw new BadRequestException('No machine requests provided');
      }

      const base = dto.requests[0];
      const rrRes = await this.repo.insertRepairRequestTx(conn, {
        requestedBy: String(dto.requestedBy),
        requestTo: String(dto.requestTo),
        status: RequestStatus.NEW,
      });
      const rrId = rrRes.insertId;

      for (const r of dto.requests) {
        const machineId = r.machineId;
        const expectedDate = new Date(r.deadline);
        if (Number.isNaN(+expectedDate)) {
          throw new BadRequestException(`Invalid date: ${r.deadline}`);
        }
        const expectedDateStr = this.formatDate(expectedDate);

        await this.repo.insertMachineReqTx(conn, {
          machineId,
          rrId,
          description: String(r.description ?? ''),
          expectedDate: expectedDateStr,
        });
      }

      await this.repo.updateMachinesStatusByRequestTx(conn, rrId, MachineStatus.REPAIRING);
      const row = await this.repo.findByIdTx(conn, rrId);
      if (row) inserted.push(row);
    });

    return inserted.map((rr) => this.toObj(rr));
  }

  async list(status?: string): Promise<RepairRequestResponseDto[]> {
    const rows = await this.repo.findAll(status);
    return rows.map((r) => this.toObj(r));
  }

  async getDetail(id: number) {
    const rows = await this.repo.findDetail(id);
    if (!rows || rows.length === 0) {
      throw new NotFoundException('Repair request not found');
    }

    const base = rows[0];
    const machines = rows
      .filter(r => r.machine_id)
      .map(r => this.toMachineReqObj(r));

    const result = this.toObj({
      ...base,
      machine: machines,
    });
    return result;
  }

  async acceptRequest(repairRequestId: number): Promise<RepairRequestResponseDto> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('ไม่พบคำขอแจ้งซ่อม');
    if (![RequestStatus.NEW].includes(req.status as RequestStatus))
      throw new BadRequestException('ไม่สามารถรับคำขอแจ้งซ่อมได้เนื่องจากไม่อยู่ในสถานะ New');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.ACCEPTED);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async dispatchRequest(repairRequestId: number): Promise<RepairRequestResponseDto> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('ไม่พบคำขอแจ้งซ่อม');

    if (req.status !== RequestStatus.ACCEPTED) {
      throw new BadRequestException('ไม่สามารถแจกจ่ายงานย่อยได้เนื่องจากไม่อยู่ในสถานะ Accepted');
    }

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.IN_PROGRESS);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }


  async completeRequest(repairRequestId: number, body: { completed: number[]; notCompleted: number[] },): Promise<RepairRequestResponseDto> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('ไม่พบคำขอแจ้งซ่อม');

    const agg = await this.repo.getTaskAggregate(repairRequestId);
    if (!agg || agg.total === 0) throw new BadRequestException('คำขอแจ้งซ่อมนี้ยังไม่ได้มีการแจกจ่ายงาน');
    if (agg.pending > 0)
      throw new BadRequestException('งานย่อยทั้งหมดต้องเสร็จก่อนที่จะปิดคำขอแจ้งซ่อม');

    const { completed = [], notCompleted = [] } = body;

    await withTx(this.db, async (conn) => {
      const newStatus = RequestStatus.CLOSED;

      await this.repo.completeRepairRequestTx(
        conn,
        repairRequestId,
        completed,
        notCompleted,
        newStatus,
      );

        for (const taskNo of completed) {
        await this.repo.insertStatusLogTx(
          conn,
          taskNo,
          repairRequestId,
          'สถานะงานซ่อม: สมบูรณ์'
        );
      }

      for (const taskNo of notCompleted) {
        await this.repo.insertStatusLogTx(
          conn,
          taskNo,
          repairRequestId,
          'สถานะงานซ่อม: ไม่สมบูรณ์'
        );
      }
    });

    await this.repo.updateMachinesStatusByRequest(repairRequestId, MachineStatus.ACTIVE)
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  async getMachineReqByReqId(repairRequestId: number): Promise<RepairRequestMachineDto[]> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('ไม่พบคำขอแจ้งซ่อม');

    const rows = await this.repo.findMachineReqByReqId(repairRequestId);
    if (!rows?.length)
      throw new NotFoundException('No machine requests found for this request');

    return rows.map(this.toMachineReqObj);
  }
}
