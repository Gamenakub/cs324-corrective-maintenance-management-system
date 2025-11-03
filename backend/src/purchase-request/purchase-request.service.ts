import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PurchaseRequestRepository, PRRow, PRItemRow } from './purchase-request.repository';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { SparePartRequest } from 'src/spare-part-request/dto/spr-response.dto';
import { SparePartRequestStatus } from 'src/spare-part-request/enums/spare-part-request-status.enum';
import { RepairTaskStatus } from 'src/repair-task/enums/repair-task-status.enum';

type PurchaseRequestItem = {
  partId: number;
  partName: string;
  quantity: number;
};

type PurchaseRequest = {
  purchaseRequestId: number;
  taskNo: number | null;
  status: PurchaseRequestStatus | string;
  requestedBy: string;
  consideredBy: string | null;
  rejectedReason: string | null;
  requestDate: Date;
  parts?: PurchaseRequestItem[];
  sparePartRequest: SparePartRequest;
  remark?: string | null;
};

@Injectable()
export class PurchaseRequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: PurchaseRequestRepository,
  ) { }

  private toItemObj(it: PRItemRow): PurchaseRequestItem {
    return {
      partId: it.part_id,
      partName: it.part_name ?? '(unknown)',
      quantity: it.quantity,
    };
  }

  private toObj(pr: PRRow & { items?: PurchaseRequestItem[]; sparePartRequest?: SparePartRequest | null }): PurchaseRequest {
    return {
      purchaseRequestId: pr.purchase_request_id,
      taskNo: pr.task_no ?? null,
      status: pr.status,
      requestedBy: pr.requested_by,
      consideredBy: pr.considered_by ?? null,
      rejectedReason: pr.rejected_reason ?? null,
      requestDate: pr.request_date,
      parts: pr.items ?? [],
      sparePartRequest: pr.sparePartRequest ?? ({} as any),
      remark: pr.remark,
    };
  }

  async list(): Promise<PurchaseRequest[]> {
    const prs = await this.repo.findAll();
    if (!prs.length) return [];

    const ids = prs.map((p) => p.purchase_request_id);
    const allItems = await Promise.all(ids.map((id) => this.repo.findItemsByPRId(id)));
    const grouped = new Map<number, PRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));

    return await Promise.all(
      prs.map(async (pr) => {
        const sprRows = await this.repo.findSPRById(pr.spare_part_request_id);
        let spr: SparePartRequest | null = null;
        if (sprRows.length) {
          const s = sprRows[0];
          const sprItems = await this.repo.findSPRItems(s.spare_part_request_id);
          spr = {
            sparePartRequestId: s.spare_part_request_id,
            requestDate: s.request_date,
            status: s.status,
            requestedBy: s.requested_by,
            consideredBy: s.considered_by,
            taskNo: s.task_no,
            repairRequestId: s.repair_request_id,
            parts: sprItems.map((it: any) => ({
              partId: it.part_id,
              partName: it.part_name,
              quantity: it.quantity,
            })),
          };
        }

        return this.toObj({
          ...pr,
          items: (grouped.get(pr.purchase_request_id) || []).map((i) => this.toItemObj(i)),
          sparePartRequest: spr,
        });
      }),
    );
  }
  async approve(purchaseRequestId: number, approverUserId: string): Promise<PurchaseRequest> {
    return withTx(this.db, async (conn) => {
      const pr = await this.repo.findByIdForUpdateTx(conn, purchaseRequestId);
      if (!pr) throw new NotFoundException('PurchaseRequest not found');
      if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVAL)
        throw new BadRequestException('PR must be WAITING_FOR_APPROVAL before approval');

      const items = await this.repo.findItemsByPRIdTx(conn, pr.purchase_request_id);

      for (const it of items) {
        const part = await this.repo.selectPartForUpdateTx(conn, it.part_id);
        if (!part) throw new NotFoundException(`Part ${it.part_id} not found`);
        const newAvailable = Math.max(0, part.available - it.quantity);
        await this.repo.updatePartAvailableTx(conn, it.part_id, newAvailable);
      }

      await this.repo.updateStatusTx(conn, pr.purchase_request_id, PurchaseRequestStatus.APPROVED, approverUserId, null);
      console.log('ApproverUserId in service:', approverUserId);
      await this.repo.updateSPRStatusTx(conn, pr.spare_part_request_id, SparePartRequestStatus.APPROVED, approverUserId, null);
      await this.repo.insertStatusLogTx(
        conn,
        pr.task_no,
        pr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: อนุมัติแล้ว`,
      );
      await this.repo.insertStatusLogTx(
        conn,
        pr.task_no,
        pr.repair_request_id,
        `สถานะคำขอซื้ออะไหล่: อนุมัติแล้ว`,
      );
      const updated = await this.repo.findByIdTx(conn, pr.purchase_request_id);
      return this.toObj(updated!);
    });
  }

  async reject(purchaseRequestId: number, dto: DecidePurchaseRequestDto, approverUserId: string): Promise<PurchaseRequest> {
    const pr = await this.repo.findById(purchaseRequestId);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    await this.repo.updateSPRStatus(pr.spare_part_request_id, SparePartRequestStatus.REJECTED, approverUserId, dto.rejectedReason ?? null);
    await this.repo.updateStatus(pr.purchase_request_id, PurchaseRequestStatus.REJECTED, approverUserId, dto.rejectedReason ?? null);
    await this.repo.updateTaskStatus(pr.task_no, RepairTaskStatus.IN_PROGRESS);
    await this.repo.insertStatusLog(
      pr.task_no,
      pr.repair_request_id,
      `สถานะคำขอเบิกอะไหล่: ไม่อนุมัติ`,
      dto.rejectedReason
    );
    await this.repo.insertStatusLog(
      pr.task_no,
      pr.repair_request_id,
      `สถานะคำขอซื้ออะไหล่: ไม่อนุมัติ`,
      dto.rejectedReason
    );
    const updated = await this.repo.findById(pr.purchase_request_id);
    return this.toObj(updated!);
  }

  async markOrdered(purchaseRequestId: number, _buyerUserId: string): Promise<PurchaseRequest> {
    const pr = await this.repo.findById(purchaseRequestId);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVED)
      throw new BadRequestException('PR must be approved');

    await this.repo.updateStatus(pr.purchase_request_id, PurchaseRequestStatus.IN_PROGRESS);
    await this.repo.updateSPRStatus(pr.spare_part_request_id,SparePartRequestStatus.IN_PROGRESS);
    await this.repo.insertStatusLog(
      pr.task_no,
      pr.repair_request_id,
      `สถานะคำขอซื้ออะไหล่: อยู่ระหว่างจัดซื้อ`,
    );

    const updated = await this.repo.findById(pr.purchase_request_id);
    return this.toObj(updated!);
  }

  async receive(purchaseRequestId: number): Promise<PurchaseRequest> {
    return withTx(this.db, async conn => {
      const pr = await this.repo.findByIdForUpdateTx(conn, purchaseRequestId);
      if (!pr) throw new NotFoundException('PurchaseRequest not found');
      if (pr.status !== PurchaseRequestStatus.IN_PROGRESS)
        throw new BadRequestException('PR must be ordered to receive');

      const items = await this.repo.findItemsByPRIdTx(conn, pr.purchase_request_id);
      for (const it of items) {
        await this.repo.incrementPartQtyTx(conn, it.part_id, it.quantity);
      }

      await this.repo.updateStatusTx(conn, pr.purchase_request_id, PurchaseRequestStatus.DONE, pr.considered_by, null);
      await this.repo.insertStatusLogTx(
        conn,
        pr.task_no,
        pr.repair_request_id,
        `สถานะคำขอซื้ออะไหล่: เสร็จสิ้น`,
      );
      const updated = await this.repo.findByIdTx(conn, pr.purchase_request_id);
      return this.toObj(updated!);
    });
  }

  async addComment(id: number, comment: string) {
    const pr = await this.repo.findById(id);
    if (!pr) throw new NotFoundException('PurchaseRequest not found');

    await this.repo.addComment(id, comment);
    await this.repo.insertStatusLog(
      pr.task_no,
      pr.repair_request_id,
      `สถานะคำขอซื้ออะไหล่: รอการอนุมัติ`,
      comment
    );
    const updated = await this.repo.findById(id);
    return this.toObj(updated!);
  }

  async listByTask(taskNo: number): Promise<PurchaseRequest[]> {
    const prs = await this.repo.findByTaskNo(taskNo);
    if (!prs.length) return [];

    const ids = prs.map(p => p.purchase_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findItemsByPRId(id)));
    const grouped = new Map<number, PRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));

    return prs.map(pr =>
      this.toObj({
        ...pr,
        items: (grouped.get(pr.purchase_request_id) || []).map(i => this.toItemObj(i)),
      }),
    );
  }

  async myRequest(userId: number): Promise<PurchaseRequest[]> {
    const prs = await this.repo.findByUserId(userId);
    if (!prs.length) return [];

    const ids = prs.map(p => p.purchase_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findItemsByPRId(id)));
    const grouped = new Map<number, PRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));

    return prs.map(pr =>
      this.toObj({
        ...pr,
        items: (grouped.get(pr.purchase_request_id) || []).map(i => this.toItemObj(i)),
      }),
    );
  }

  async getDetail(id: number): Promise<PurchaseRequest | null> {
    const pr = await this.repo.findById(id);
    if (!pr) return null;
    console.log("PurchaseRequestService.getDetail: PR found:", pr);
    const items = await this.repo.findItemsByPRId(id);
    const sprRows = await this.repo.findSPRById(pr.spare_part_request_id);
    let spr: SparePartRequest | null = null;

    if (sprRows.length) {
      const s = sprRows[0];
      const sprItems = await this.repo.findSPRItems(s.spare_part_request_id);

      spr = {
        sparePartRequestId: s.spare_part_request_id,
        requestDate: s.request_date,
        status: s.status,
        requestedBy: s.requested_by,
        consideredBy: s.considered_by,
        taskNo: s.task_no,
        repairRequestId: s.repair_request_id,
        parts: sprItems.map((it: any) => ({
          partId: it.part_id,
          partName: it.part_name,
          quantity: it.quantity,
        })),
      };
    }
    console.log("PurchaseRequestService.getDetail:", pr);
    return this.toObj({
      ...pr,
      items: items.map((i) => this.toItemObj(i)),
      sparePartRequest: spr,
    });
  }

}
