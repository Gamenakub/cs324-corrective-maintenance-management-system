import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';

type PurchaseRequestItem = {
  purchaseRequestListId: number;
  partId: number;
  quantity: number;
  note: string | null;
  // ถ้ามี relation part
  part?: {
    partId: number;
    partName: string;
    available: number;
    quantity: number;
    unit?: string | null;
  };
};

type PurchaseRequest = {
  purchaseRequestId: number;
  taskNo: number | null;
  status: PurchaseRequestStatus;
  approvedBy: number | null;
  rejectReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  items?: PurchaseRequestItem[];
  // ถ้าต้องการแนบ SPR เดิม
  sparePartRequest?: {
    requestId: number;
    status: string;
  } | null;
};

@Injectable()
export class PurchaseRequestService {
  constructor(private prisma: PrismaService) {}

  private toItemObj = (it: any): PurchaseRequestItem => ({
    purchaseRequestListId: it.purchase_request_list_id,
    partId: it.part_id,
    quantity: it.quantity,
    note: it.note ?? null,
    part: it.part
      ? {
          partId: it.part.part_id,
          partName: it.part.part_name,
          available: it.part.available,
          quantity: it.part.quantity,
          unit: it.part.unit ?? null,
        }
      : undefined,
  });

  private toObj = (pr: any): PurchaseRequest => ({
    purchaseRequestId: pr.purchase_request_id,
    taskNo: pr.task_no ?? null,
    status: pr.status,
    approvedBy: pr.approved_by ?? null,
    rejectReason: pr.reject_reason ?? null,
    createdAt: pr.created_at,
    updatedAt: pr.updated_at,
    items: pr.items ? pr.items.map(this.toItemObj) : undefined,
    sparePartRequest: pr.sparePartRequest
      ? {
          requestId: pr.sparePartRequest.request_id,
          status: pr.sparePartRequest.status,
        }
      : null,
  });

  async approve(dto: DecidePurchaseRequestDto, approverUserId: number): Promise<PurchaseRequest> {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchaseRequestId },
      select: { status: true, purchase_request_id: true },
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVE) {
      throw new BadRequestException('PR must be WAITING_FOR_APPROVE');
    }

    const updated = await this.prisma.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: { status: PurchaseRequestStatus.APPROVE, approved_by: approverUserId, reject_reason: null },
      select: {
        purchase_request_id: true,
        task_no: true,
        status: true,
        approved_by: true,
        reject_reason: true,
        request_date: true,
      },
    });
    return this.toObj(updated);
  }

  async reject(dto: DecidePurchaseRequestDto, approverUserId: number): Promise<PurchaseRequest> {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchaseRequestId },
      select: { purchase_request_id: true, status: true },
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status === PurchaseRequestStatus.RECEIVED) {
      throw new BadRequestException('Cannot reject a received PR');
    }

    const updated = await this.prisma.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: {
        status: PurchaseRequestStatus.REJECT,
        approved_by: approverUserId,
        reject_reason: dto.reason ?? null,
      },
      select: {
        purchase_request_id: true,
        task_no: true,
        status: true,
        approved_by: true,
        reject_reason: true,
        request_date: true,
      },
    });
    return this.toObj(updated);
  }

  async markOrdered(dto: MarkOrderedDto, _buyerUserId: number): Promise<PurchaseRequest> {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchaseRequestId },
      select: { status: true, purchase_request_id: true },
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVE) {
      throw new BadRequestException('PR must be APPROVE before ORDERED');
    }

    const updated = await this.prisma.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: { status: PurchaseRequestStatus.ORDERED },
      select: {
        purchase_request_id: true,
        task_no: true,
        status: true,
        approved_by: true,
        reject_reason: true,
        request_date: true,
      },
    });
    return this.toObj(updated);
  }

  async receive(dto: ReceivePurchaseRequestDto, _receiverUserId: number): Promise<PurchaseRequest> {
    return this.prisma.$transaction(async (tx) => {
      // โหลด PR + รายการ
      const pr = await tx.purchaseRequest.findUnique({
        where: { purchase_request_id: dto.purchaseRequestId },
        include: { items: true },
      });
      if (!pr) throw new NotFoundException('PurchaseRequest not found');

      // ต้องอยู่สถานะ ORDERED เท่านั้น
      if (pr.status !== PurchaseRequestStatus.ORDERED) {
        throw new BadRequestException('PR must be ORDERED to receive');
      }

      // ตัดสต็อกเข้าตามยอด
      for (const it of pr.items) {
        await tx.sparePart.update({
          where: { part_id: it.part_id },
          data: {
            available: { increment: it.quantity },
            quantity: { increment: it.quantity },
          },
        });
      }

      const updated = await tx.purchaseRequest.update({
        where: { purchase_request_id: pr.purchase_request_id },
        data: { status: PurchaseRequestStatus.RECEIVED },
        select: {
          purchase_request_id: true,
          task_no: true,
          status: true,
          approved_by: true,
          reject_reason: true,
          request_date: true,
        },
      });

      return this.toObj(updated);
    });
  }

  async listByTask(taskNo: number): Promise<PurchaseRequest[]> {
    const rows = await this.prisma.purchaseRequest.findMany({
      where: { task_no: taskNo },
      orderBy: { purchase_request_id: 'desc' },
      include: { items: true },
    });
    return rows.map(this.toObj);
  }

  async getDetail(id: number): Promise<PurchaseRequest | null> {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: id },
      include: {
        items: {
          include: { part: true },
        },
        sparePartRequest: true,
      },
    });
    return pr ? this.toObj(pr) : null;
  }
}
