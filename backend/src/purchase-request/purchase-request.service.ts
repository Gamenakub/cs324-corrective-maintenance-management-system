import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PurchaseRequestRepository, PRRow, PRItemRow, PartRow } from './purchase-request.repository';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';

// Item ใน PurchaseRequest
type PurchaseRequestItem = {
  purchaseRequestId: string;
  partId: string;
  quantity: number;
  part?: {
    partId: string;
    partName: string;
    available: 0 | 1;
    quantity: number;
    unit: string;
  };
};

// ค่าที่จะส่งกลับให้ controller
type PurchaseRequest = {
  purchaseRequestId: string;
  taskNo: number | null;
  status: PurchaseRequestStatus | string;
  approvedBy: string | null;
  rejectedReason: string | null;
  requestDate: Date;
  items?: PurchaseRequestItem[];
};

@Injectable()
export class PurchaseRequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: PurchaseRequestRepository,
  ) {}

  // แปลง purchase request item จาก row เป็น object
  private toItemObj(it: { purchase_request_id: string; part_id: string; quantity: number; part?: PartRow }): PurchaseRequestItem {
    return {
      purchaseRequestId: it.purchase_request_id,
      partId: it.part_id,
      quantity: it.quantity,
      part: it.part
        ? {
            partId: it.part.part_id,
            partName: it.part.part_name,
            available: it.part.available,
            quantity: it.part.quantity,
            unit: it.part.unit,
          }
        : undefined,
    };
  }

  // แปลง purchase request row เป็น object
  private toObj(pr: PRRow & { items?: ReturnType<PurchaseRequestService['toItemObj']>[] }): PurchaseRequest {
    return {
      purchaseRequestId: pr.purchase_request_id,
      taskNo: pr.task_no ?? null,
      status: pr.status,
      approvedBy: pr.approved_by ?? null,
      rejectedReason: pr.rejected_reason ?? null,
      requestDate: pr.request_date,
      items: pr.items,
    };
  }

  // อนุมัติ Purchase Request
  async approve(dto: DecidePurchaseRequestDto, approverUserId: string): Promise<PurchaseRequest> {
    const pr = await this.repo.findById(dto.purchaseRequestId);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVE) {
      throw new BadRequestException('PR must be WAITING_FOR_APPROVE');
    }
    await this.repo.updateStatus(pr.purchase_request_id, PurchaseRequestStatus.APPROVE, approverUserId, null);
    const updated = await this.repo.findById(pr.purchase_request_id);
    return this.toObj(updated!);
  }

  // ปฏิเสธ Purchase Request
  async reject(dto: DecidePurchaseRequestDto, approverUserId: string): Promise<PurchaseRequest> {
    const pr = await this.repo.findById(dto.purchaseRequestId);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');

    await this.repo.updateStatus(pr.purchase_request_id, PurchaseRequestStatus.REJECT, approverUserId, dto.reason ?? null);
    const updated = await this.repo.findById(pr.purchase_request_id);
    return this.toObj(updated!);
  }

  // ทำเครื่องหมายว่า "สั่งซื้อแล้ว"
  async markOrdered(dto: MarkOrderedDto, _buyerUserId: string): Promise<PurchaseRequest> {
    const pr = await this.repo.findById(dto.purchaseRequestId);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVE) {
      throw new BadRequestException('PR must be APPROVE before ORDERED');
    }
    await this.repo.updateStatus(pr.purchase_request_id, PurchaseRequestStatus.ORDERED, pr.approved_by, null);
    const updated = await this.repo.findById(pr.purchase_request_id);
    return this.toObj(updated!);
  }

  // รับของเข้าคลัง
  async receive(dto: ReceivePurchaseRequestDto, _receiverUserId: string): Promise<PurchaseRequest> {
    return withTx(this.db, async (conn) => {
      const pr = await this.repo.findByIdForUpdateTx(conn, dto.purchaseRequestId);
      if (!pr) throw new NotFoundException('PurchaseRequest not found');
      if (pr.status !== PurchaseRequestStatus.ORDERED) {
        throw new BadRequestException('PR must be ORDERED to receive');
      }

      const items = await this.repo.findItemsByPRIdTx(conn, pr.purchase_request_id);
      for (const it of items) {
        await this.repo.incrementPartQtyTx(conn, it.part_id, it.quantity);
      }

      await this.repo.updateStatusTx(conn, pr.purchase_request_id, PurchaseRequestStatus.RECEIVED, pr.approved_by, null);

      const updated = await this.repo.findByIdTx(conn, pr.purchase_request_id);
      return this.toObj(updated!);
    });
  }

  // ดึง Purchase Request ทั้งหมดของ task และรวมรายการ + รายละเอียดอะไหล่
  async listByTask(taskNo: number): Promise<PurchaseRequest[]> {
    const prs = await this.repo.findByTaskNo(taskNo);
    if (!prs.length) return [];

    const ids = prs.map((p) => p.purchase_request_id);
    const items = await this.repo.findItemsByPRIds(ids);

    const partIds = Array.from(new Set(items.map((i) => i.part_id)));
    const parts = await this.repo.findPartsByIds(partIds);
    const partMap = new Map(parts.map((p) => [p.part_id, p]));

    const grouped: Record<string, (PRItemRow & { part?: PartRow })[]> = {};
    for (const it of items) {
      (grouped[it.purchase_request_id] ||= []).push({
        ...it,
        part: partMap.get(it.part_id),
      });
    }

    return prs.map((p) =>
      this.toObj({
        ...p,
        items: (grouped[p.purchase_request_id] || []).map((it) =>
          this.toItemObj({
            purchase_request_id: it.purchase_request_id,
            part_id: it.part_id,
            quantity: it.quantity,
            part: it.part,
          }),
        ),
      }),
    );
  }

  // รายละเอียดของแต่ละ Purchase Request พร้อมรายการ
  async getDetail(id: string): Promise<PurchaseRequest | null> {
    const pr = await this.repo.findById(id);
    if (!pr) return null;

    const items = await this.repo.findItemsByPRId(id);
    const partIds = Array.from(new Set(items.map((i) => i.part_id)));
    const parts = await this.repo.findPartsByIds(partIds);
    const pmap = new Map(parts.map((p) => [p.part_id, p]));

    return this.toObj({
      ...pr,
      items: items.map((it) =>
        this.toItemObj({
          purchase_request_id: it.purchase_request_id,
          part_id: it.part_id,
          quantity: it.quantity,
          part: pmap.get(it.part_id),
        }),
      ),
    });
  }
}
