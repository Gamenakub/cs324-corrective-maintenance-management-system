import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';

@Injectable()
export class PurchaseRequestService {
  constructor(private prisma: PrismaService) {}

  async approve(dto: DecidePurchaseRequestDto, approverUserId: number) {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchase_request_id },
      select: { status: true, purchase_request_id: true },
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVE) {
      throw new BadRequestException('PR must be WAITING_FOR_APPROVE');
    }
    return this.prisma.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: { status: PurchaseRequestStatus.APPROVE, approved_by: approverUserId },
    });
  }

async reject(dto: DecidePurchaseRequestDto, approverUserId: number) {
  const pr = await this.prisma.purchaseRequest.findUnique({
    where: { purchase_request_id: dto.purchase_request_id },
    select: { purchase_request_id: true },
  });
  if (!pr) throw new NotFoundException('PurchaseRequest not found');
  return this.prisma.purchaseRequest.update({
    where: { purchase_request_id: pr.purchase_request_id },
    data: {
      status: PurchaseRequestStatus.REJECT,
      approved_by: approverUserId,
      reject_reason: dto.reason ?? null,
    },
  });
}


  async markOrdered(dto: MarkOrderedDto, buyerUserId: number) {
    const pr = await this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchase_request_id },
      select: { status: true, purchase_request_id: true },
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVE) {
      throw new BadRequestException('PR must be APPROVE before ORDERED');
    }
    // หมายเหตุ: schema ไม่มี po_number / ordered_by จึงอัปเดตเฉพาะ status
    return this.prisma.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: { status: PurchaseRequestStatus.ORDERED },
    });
  }

async receive(dto: ReceivePurchaseRequestDto, _receiverUserId: number) {
  return this.prisma.$transaction(async (tx) => {
    // โหลด PR พร้อมรายการ
    const pr = await tx.purchaseRequest.findUnique({
      where: { purchase_request_id: dto.purchase_request_id },
      include: { items: true }, // items: PurchaseRequestList[]
    });
    if (!pr) throw new NotFoundException('PurchaseRequest not found');

    // รับของได้เฉพาะหลังสั่งซื้อแล้วเท่านั้น (กันการรับซ้ำ)
    if (pr.status !== PurchaseRequestStatus.ORDERED) {
      throw new BadRequestException('PR must be ORDERED to receive');
    }

    // ตัดสต็อกเข้า (เพิ่ม) ตาม "ยอดที่สั่ง" ทุกบรรทัด
    for (const it of pr.items) {
      await tx.sparePart.update({
        where: { part_id: it.part_id },
        data: {
          available: { increment: it.quantity },
          quantity:  { increment: it.quantity },
        },
      });
    }

    // ปิด PR เป็น RECEIVED
    const updated = await tx.purchaseRequest.update({
      where: { purchase_request_id: pr.purchase_request_id },
      data: { status: PurchaseRequestStatus.RECEIVED },
    });

    return updated;
  });
}

  async listByTask(task_no: number) {
    return this.prisma.purchaseRequest.findMany({
      where: { task_no },
      orderBy: { purchase_request_id: 'desc' },
      include: { items: true },
    });
  }

  async getDetail(id: number) {
    return this.prisma.purchaseRequest.findUnique({
      where: { purchase_request_id: id },
      include: {
        items: { include: { part: true } }, // ถ้า PurchaseRequestList ไม่มี relation part ให้เปลี่ยนเป็น items: true
        sparePartRequest: true, // ชื่อตาม model: sparePartRequest (ไม่ใช่ purchaseRequests)
      },
    });
  }
}
