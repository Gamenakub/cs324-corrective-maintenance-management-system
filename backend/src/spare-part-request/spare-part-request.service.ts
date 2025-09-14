import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { SparePartRequestStatus } from './enums/spare-part-request-status.enum';
import { RepairTaskStatus } from '../repair-task/enums/repair-task-status.enum';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { PurchaseRequestStatus } from 'src/purchase-request/enums/purchase-request.enum';

type SparePartRequestItem = {
  sparePartRequestListId: number;
  partId: number;
  quantity: number;
  part?: {
    partId: number;
    partName: string;
    unit: string | null;
    available: number;
    quantity: number;
  };
};

type PurchaseRequestItem = {
  purchaseRequestListId: number;
  partId: number;
  quantity: number;
};

type PurchaseRequest = {
  purchaseRequestId: number;
  status: PurchaseRequestStatus | string;
  taskNo: number | null;
  repairRequestId: number | null;
  sparePartRequestId: number | null;
  items?: PurchaseRequestItem[];
};

type SparePartRequest = {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus | string;
  requestedBy: number;
  approvedBy: number | null;
  taskNo: number;
  repairRequestId: number;
  items?: SparePartRequestItem[];
  purchaseRequests?: PurchaseRequest[];
};

@Injectable()
export class SparePartRequestService {
  constructor(private prisma: PrismaService) {}

  private toItemObj = (it: any): SparePartRequestItem => ({
    sparePartRequestListId: it.spare_part_request_list_id,
    partId: it.part_id,
    quantity: it.quantity,
    part: it.part
      ? {
          partId: it.part.part_id,
          partName: it.part.part_name,
          unit: it.part.unit,
          available: it.part.available,
          quantity: it.part.quantity,
        }
      : undefined,
  });

  private toPRItemObj = (it: any): PurchaseRequestItem => ({
    purchaseRequestListId: it.purchase_request_list_id,
    partId: it.part_id,
    quantity: it.quantity,
  });

  private toPRObj = (pr: any): PurchaseRequest => ({
    purchaseRequestId: pr.purchase_request_id,
    status: pr.status,
    taskNo: pr.task_no ?? null,
    repairRequestId: pr.repair_request_id ?? null,
    sparePartRequestId: pr.spare_part_request_id ?? null,
    items: pr.items ? pr.items.map(this.toPRItemObj) : undefined,
  });

  private toObj = (spr: any): SparePartRequest => ({
    sparePartRequestId: spr.spare_part_request_id,
    requestDate: spr.request_date,
    status: spr.status,
    requestedBy: spr.requested_by,
    approvedBy: spr.approved_by ?? null,
    taskNo: spr.task_no,
    repairRequestId: spr.repair_request_id,
    items: spr.items ? spr.items.map(this.toItemObj) : undefined,
    purchaseRequests: spr.purchaseRequests ? spr.purchaseRequests.map(this.toPRObj) : undefined,
  });

  // MT สร้างใบขอเบิกอะไหล่
  async create(dto: CreateSparePartRequestDto, technicianUserId: number) {
    // ตรวจ task และสิทธิ์
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.taskNo },
      select: { task_no: true, technician_id: true, task_status: true },
    });
    if (!task) throw new NotFoundException('Repair task not found');
    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You do not have permission for this task');
    }
    if (task.task_status !== RepairTaskStatus.IN_PROGRESS) {
      throw new BadRequestException('You can not request spare part for this task now');
    }

    // โหลด part และเช็คสต็อก
    const partIds = dto.items.map((i) => i.partId);
    const parts = await this.prisma.sparePart.findMany({
      where: { part_id: { in: partIds } },
    });
    const partsMap = new Map(parts.map((p) => [p.part_id, p]));

    const shortages: { partId: number; need: number; available: number }[] = [];
    for (const item of dto.items) {
      const p = partsMap.get(item.partId);
      if (!p) throw new BadRequestException(`Part ${item.partId} not found`);
      if (p.available < item.quantity) {
        shortages.push({ partId: item.partId, need: item.quantity, available: p.available });
      }
    }

    // ทำธุรกรรม: สร้าง SPR (และ PR ถ้าขาด)
    return this.prisma.$transaction(async (ts) => {
      const spr = await ts.sparePartRequest.create({
        data: {
          request_date: new Date(),
          status: SparePartRequestStatus.WAITING_FOR_APPROVE,
          requested_by: technicianUserId,
          task_no: dto.taskNo,
          repair_request_id: dto.repairRequestId,
          items: {
            create: dto.items.map((it) => ({
              part_id: it.partId,
              quantity: it.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // อัปเดตสถานะ task ระหว่างรอคลังอนุมัติ
      await ts.repairTask
        .update({
          where: { task_no: dto.taskNo },
          data: { task_status: RepairTaskStatus.WAITING_FOR_APPROVE },
        })
        .catch(() => null);

      if (shortages.length) {
        const pr = await ts.purchaseRequest.create({
          data: {
            requested_by: technicianUserId,
            status: PurchaseRequestStatus.WAITING_FOR_APPROVE,
            task_no: dto.taskNo,
            repair_request_id: dto.repairRequestId,
            spare_part_request_id: spr.spare_part_request_id,
            items: {
              create: shortages.map((s) => ({
                part_id: s.partId,
                quantity: s.need - s.available,
              })),
            },
          },
          include: { items: true },
        });

        return {
          sparePartRequest: this.toObj(spr),
          purchaseRequest: this.toPRObj(pr),
          shortages, // ใช้ camelCase แล้ว
        };
      }

      // ของพอ: ยังไม่ตัดสต็อกจนกว่าคลังจะอนุมัติ
      return { sparePartRequest: this.toObj(spr) };
    });
  }

  // คลังอนุมัติใบขอเบิก + ตัดสต็อก
  async approve(dto: DecideSparePartRequestDto, storageUserId: number): Promise<SparePartRequest> {
    return this.prisma.$transaction(async (ts) => {
      const spr = await ts.sparePartRequest.findUnique({
        where: { spare_part_request_id: dto.sparePartRequestId },
        include: { items: true },
      });
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.status !== SparePartRequestStatus.WAITING_FOR_APPROVE) {
        throw new BadRequestException('Request must be WAITING_FOR_APPROVE');
      }

      // ตรวจสต็อกและตัดออก
      for (const it of spr.items) {
        const part = await ts.sparePart.findUnique({ where: { part_id: it.part_id } });
        if (!part || part.available < it.quantity) {
          throw new BadRequestException(`Insufficient stock for part ${it.part_id}`);
        }
        await ts.sparePart.update({
          where: { part_id: it.part_id },
          data: {
            available: part.available - it.quantity,
            quantity: part.quantity - it.quantity,
          },
        });
      }

      const updated = await ts.sparePartRequest.update({
        where: { spare_part_request_id: spr.spare_part_request_id },
        data: { status: SparePartRequestStatus.APPROVE, approved_by: storageUserId },
        include: { items: true },
      });

      return this.toObj(updated);
    });
  }

  async reject(dto: DecideSparePartRequestDto, storageUserId: number): Promise<SparePartRequest> {
    const updated = await this.prisma.sparePartRequest.update({
      where: { spare_part_request_id: dto.sparePartRequestId },
      data: {
        status: SparePartRequestStatus.REJECT,
        approved_by: storageUserId,
        reject_reason: dto.rejectReason ?? null,
      },
      include: { items: true },
    });
    return this.toObj(updated);
  }

  /* -------------------------------- queries ------------------------------- */

  async listByTask(taskNo: number): Promise<SparePartRequest[]> {
    const rows = await this.prisma.sparePartRequest.findMany({
      where: { task_no: taskNo },
      orderBy: { spare_part_request_id: 'desc' },
      include: { items: true },
    });
    return rows.map(this.toObj);
  }

  async getDetail(id: number): Promise<SparePartRequest | null> {
    const spr = await this.prisma.sparePartRequest.findUnique({
      where: { spare_part_request_id: id },
      include: {
        items: { include: { part: true } },
        purchaseRequests: { include: { items: true } }, // ระวังชื่อ relation ให้ตรงกับ Prisma schema
      },
    });
    return spr ? this.toObj(spr) : null;
  }

  /* ------------------------------ receive flow ---------------------------- */

  async receive(dto: ReceiveSparePartRequestDto, technicianUserId: number): Promise<{ sparePartRequest: SparePartRequest }> {
    return this.prisma.$transaction(async (tx) => {
      const spr = await tx.sparePartRequest.findUnique({
        where: { spare_part_request_id: dto.sparePartRequestId },
        select: {
          spare_part_request_id: true,
          status: true,
          requested_by: true,
          approved_by: true,
          task_no: true,
        },
      });
      if (!spr) throw new NotFoundException('SparePartRequest not found');

      if (spr.requested_by !== technicianUserId) {
        throw new ForbiddenException('Only the requester technician can receive parts');
      }
      if (spr.status !== SparePartRequestStatus.APPROVE) {
        throw new BadRequestException('Request must be approved by storage before receiving');
      }

      const updatedSpr = await tx.sparePartRequest.update({
        where: { spare_part_request_id: spr.spare_part_request_id },
        data: { status: SparePartRequestStatus.DONE },
        include: { items: true },
      });

      // รับของแล้วให้ task กลับไป IN_PROGRESS
      await tx.repairTask.update({
        where: { task_no: spr.task_no },
        data: { task_status: RepairTaskStatus.IN_PROGRESS },
      });

      return { sparePartRequest: this.toObj(updatedSpr) };
    });
  }
}
