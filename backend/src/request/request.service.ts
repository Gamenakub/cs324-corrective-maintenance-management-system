import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { RequestRepository, RRRow } from './request.repository';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';
import { RequestStatus } from './enum/request.status';
import { MachineRepairStatus } from 'src/machine/enums/machine-status.enum';

// service = รวมกฎธุรกิจ เอา repo มาเรียงเป็น use case ที่ชัดเจน
type RepairRequest = {
  repairRequestId: number;
  description: string;
  requestedBy: string;
  requestTo: string;
  deadline: string;
  status: string;
  machine?: { serialNo: string; name: string; description: string | null };
};

type MachineRequest = {
  serialNo: string;
  description: string | null;
  expectedDate: string;
};

@Injectable()
export class RequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: RequestRepository,
  ) {}

  // แปลง row เป็น object สำหรับคืนค่าให้ controller
  private toObj = (r: any): RepairRequest => {
    const machine = r.machine
      ? { serialNo: r.machine.serial_no, name: r.machine.name, description: r.machine.description ?? null }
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

private toMachineReqObj = (r: any): MachineRequest => {
  return {
    serialNo: r.serial_no,
    description: r.description ?? null,
    expectedDate:
      r.expected_date instanceof Date
        ? r.expected_date.toISOString().split('T')[0]
        : String(r.expected_date),
  };
};


  private formatDate(d: Date) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // สร้างคำขอหลายรายการในรอบเดียว
  async createMany(dto: CreateMaintenanceRequestsDto): Promise<CreateMaintenanceRequestsResponseDto> {
    const inserted: RRRow[] = [];

    await withTx(this.db, async (conn) => {
      for (const r of dto.requests) {
        const serials: string[] = Array.isArray((r as any).serialNos)
          ? (r as any).serialNos.map(String)
          : [String((r as any).serialNo)].filter(Boolean);

        const deadlineDate = new Date(r.deadline);
        if (Number.isNaN(+deadlineDate)) throw new BadRequestException(`Invalid deadline: ${r.deadline}`);
        const deadlineStr = this.formatDate(deadlineDate);

        // สร้างคำขอ
        const rrRes = await this.repo.insertRepairRequestTx(conn, {
          requestedBy: String(r.requestedBy),
          requestTo: String(r.requestTo),
        });
        const rrId = rrRes.insertId;

        // ใส่รายการเครื่อง
        for (const sn of serials) {
          await this.repo.insertMachineReqTx(conn, {
            serialNo: sn,
            rrId,
            description: String(r.description ?? ''),
            expectedDate: deadlineStr,
          });
        }

        // ตั้งสถานะเครื่องทั้งหมดเป็น REPAIRING
        await this.repo.updateMachinesStatusByRequestTx(conn, rrId, MachineRepairStatus.REPAIRING);

        // คืนค่าที่สร้าง (อ่านจากหัวคำขอ)
        const row = await this.repo.findByIdTx(conn, rrId);
        if (row) inserted.push(row);
      }
    });

    return { items: inserted.map((rr) => this.toObj(rr)) };
  }

  // list คำขอพร้อม filter
  async list(params?: { status?: string; machineId?: string; requestedBy?: string }): Promise<RepairRequest[]> {
    const rows = await this.repo.list({ status: params?.status, requestedBy: params?.requestedBy });
    return rows.map(r => this.toObj(r));
  }

  // รับคำขอเข้าระบบ (เปลี่ยน PENDING/REWORK เป็น ACCEPTED)
  async acceptRequest(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');
    if (req.status !== RequestStatus.PENDING && req.status !== RequestStatus.REWORK) {
      throw new BadRequestException('Only pending requests can be accepted');
    }
    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.ACCEPT);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  // ปิดงานคำขอ (เช็คให้งานย่อยครบถ้วนก่อน)
  async completeRequest(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    const agg = await this.repo.getTaskAggregate(repairRequestId);
    if (!agg || agg.total === 0) throw new BadRequestException('This request has no tasks to complete');
    if (agg.pending > 0) throw new BadRequestException('All subtasks must be COMPLETE before finishing the request');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.DONE);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

  // ลูกค้าตรวจรับงานแล้ว ปิดคำขอ และคืนสถานะเครื่องเป็น AVAILABLE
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

  // ส่งแก้งาน (ตั้งสถานะ REWORK)
  async rejectResult(repairRequestId: number): Promise<RepairRequest> {
    const req = await this.repo.findById(repairRequestId);
    if (!req) throw new NotFoundException('Repair request not found');

    await this.repo.updateRequestStatus(repairRequestId, RequestStatus.REWORK);
    const updated = await this.repo.findById(repairRequestId);
    return this.toObj(updated!);
  }

async getMachineReqByReqId(repairRequestId: number) {
  // ตรวจสอบว่ามีคำขอจริงไหม
  const req = await this.repo.findById(repairRequestId);
  if (!req) throw new NotFoundException('Repair request not found');

  const rows = await this.repo.findMachineReqByReqId(repairRequestId);

  // ถ้าไม่มีรายการเครื่อง
  if (!rows || rows.length === 0)
    throw new NotFoundException('No machine requests found for this request');

  return rows.map(this.toMachineReqObj);
}

}
