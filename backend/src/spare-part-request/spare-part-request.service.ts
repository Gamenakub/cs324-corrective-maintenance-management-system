import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { SparePartRequestStatus } from './enums/spare-part-request-status.enum';
import { RepairTaskStatus } from '../repair-task/enums/repair-task-status.enum';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { PurchaseRequestStatus } from 'src/purchase-request/enums/purchase-request.enum';


@Injectable()
export class SparePartRequestService {
  constructor(private prisma: PrismaService) {}

  // Maintenance Technician สร้างใบขอเบิกอะไหล่
  async create(dto: CreateSparePartRequestDto, technicianUserId: number) {
    // ตรวจ task และสิทธิ์
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.task_no },
      select: { task_no: true, technician_id: true, task_status: true },
    });
    if (!task) {
      throw new NotFoundException('Repair task not found');
    }
    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You do not have permission for this task');
    }
    if (task.task_status !== RepairTaskStatus.IN_PROGRESS) {
      throw new BadRequestException('You can not request spare part for this task now');
    }

    // โหลดรายการอะไหล่และเช็คสต็อก
    const partIds = dto.items.map(i => i.part_id);
    const parts = await this.prisma.sparePart.findMany({ where: { part_id: { in: partIds } } });
    const partsMap = new Map(parts.map(p => [p.part_id, p]));

    // หาจำนวนอะไหล่ที่ขาด stock
    const shortages: { part_id: number; need: number; available: number }[] = [];
    for (const item of dto.items) {
      const p = partsMap.get(item.part_id);
      if (!p) {
        throw new BadRequestException(`Part ${item.part_id} not found`);
      } 
      if (p.available < item.quantity) {
        shortages.push({ part_id: item.part_id, need: item.quantity, available: p.available });
      }
    }

    // ถ้าขาดสต็อก สร้าง PurchaseRequest
    return this.prisma.$transaction(async (ts) => {
      const spr = await ts.sparePartRequest.create({
        data: {
          request_date: new Date(),
          status: SparePartRequestStatus.WAITING_FOR_APPROVE,
          requested_by: technicianUserId,
          task_no: dto.task_no,
          repair_request_id: dto.repair_request_id,
          items: {
            create: dto.items.map(it => ({
              part_id: it.part_id,
              quantity: it.quantity,
            })),
          },
        },
        include: { items: true },
      });

      await ts.repairTask.update({
        where: { task_no: dto.task_no },
        data: { task_status: RepairTaskStatus.WAITING_FOR_APPROVE }, 
      }).catch(() => null);

      if (shortages.length) {
        const pr = await ts.purchaseRequest.create({
          data: {
            requested_by: technicianUserId,
            status: PurchaseRequestStatus.WAITING_FOR_APPROVE,
            task_no: dto.task_no,
            repair_request_id: dto.repair_request_id,
            spare_part_request_id: spr.spare_part_request_id,
            items: {
              create: shortages.map(s => ({
                part_id: s.part_id,
                quantity: s.need - s.available,
              })),
            },
          },
          include: { items: true },
        });

        return { sparePartRequest: spr, purchaseRequest: pr, shortages };
      }

      // ของพอ แต่ยังไม่ตัดสต็อกจนกว่าคลังจะอนุมัติ
      return { sparePartRequest: spr };
    });
  }

  // คลังอนุมัติใบขอเบิก ตัดสต็อก
  async approve(dto: DecideSparePartRequestDto, storageUserId: number) {
    return this.prisma.$transaction(async (ts) => {
      const spr = await ts.sparePartRequest.findUnique({
        where: { spare_part_request_id: dto.spare_part_request_id },
        include: { items: true },
      });
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.status !== SparePartRequestStatus.WAITING_FOR_APPROVE) {
        throw new BadRequestException('Request must be WAITING_FOR_APPROVE');
      }

      // ตรวจสต็อกอีกรอบแล้วตัดออก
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
      });

      return updated;
    });
  }

  async reject(dto: DecideSparePartRequestDto, storageUserId: number) {
    return this.prisma.sparePartRequest.update({
      where: { spare_part_request_id: dto.spare_part_request_id },
      data: {
        status: SparePartRequestStatus.REJECT,
        approved_by: storageUserId,
        reject_reason: dto.reject_reason ?? null,
      },
    });
  }

  async listByTask(task_no: number) {
    return this.prisma.sparePartRequest.findMany({
      where: { task_no },
      orderBy: { spare_part_request_id: 'desc' },
      include: { items: true },
    });
  }

  async getDetail(id: number) {
    return this.prisma.sparePartRequest.findUnique({
      where: { spare_part_request_id: id },
      include: { items: { include: { part: true } }, purchaseRequests: true },
    });
  }

async receive(dto: ReceiveSparePartRequestDto, technicianUserId: number) {
  return this.prisma.$transaction(async (tx) => {
    const spr = await tx.sparePartRequest.findUnique({
      where: { spare_part_request_id: dto.spare_part_request_id },
      select: {
        spare_part_request_id: true,
        status: true,
        requested_by: true,
        approved_by: true,
        task_no: true,
      },
    });
    if (!spr) {
      throw new NotFoundException('SparePartRequest not found');
    }

    if (spr.requested_by !== technicianUserId) {
      throw new ForbiddenException('Only the requester technician can receive parts');
    }

    if (spr.status !== SparePartRequestStatus.APPROVE) {
      throw new BadRequestException('Request must be approved by storage before receiving');
    }

    const updatedSpr = await tx.sparePartRequest.update({
      where: { spare_part_request_id: spr.spare_part_request_id },
      data: {
        status: SparePartRequestStatus.DONE, 
      },
    });

    await tx.repairTask.update({
      where: { task_no: spr.task_no },
      data: {
        task_status: RepairTaskStatus.IN_PROGRESS,
      },
    });

    return { sparePartRequest: updatedSpr };
  });
}
}

