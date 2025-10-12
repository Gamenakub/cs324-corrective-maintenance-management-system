import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { SparePartRequestStatus } from './enums/spare-part-request-status.enum';
import { RepairTaskStatus } from '../repair-task/enums/repair-task-status.enum';
import { PurchaseRequestStatus } from 'src/purchase-request/enums/purchase-request.enum';
import {
  SparePartRequestRepository,
  SPRRow, SPRItemRow, PartRow, PRRow, PRItemRow,
} from './spare-part-request.repository';

// shape สำหรับตอบ controller
type SparePartRequestItem = {
  sparePartRequestListId: number;
  partId: string;
  quantity: number;
  part?: { partId: string; partName: string; unit: string; available: 0 | 1; quantity: number };
};

type PurchaseRequestItem = { purchaseRequestId: string; partId: string; quantity: number };

type PurchaseRequest = {
  purchaseRequestId: string;
  status: PurchaseRequestStatus | string;
  taskNo: number | null;
  repairRequestId: number | null;
  items?: PurchaseRequestItem[];
};

type SparePartRequest = {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus | string;
  requestedBy: string;
  approvedBy: string | null;
  taskNo: number;
  repairRequestId: number;
  items?: SparePartRequestItem[];
  purchaseRequests?: PurchaseRequest[];
};

@Injectable()
export class SparePartRequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: SparePartRequestRepository,
  ) {}

  // mapper ให้ response อ่านง่าย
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
    purchaseRequestId: it.purchase_request_id,
    partId: it.part_id,
    quantity: it.quantity,
  });

  private toPRObj = (pr: any): PurchaseRequest => ({
    purchaseRequestId: pr.purchase_request_id,
    status: pr.status,
    taskNo: pr.task_no ?? null,
    repairRequestId: pr.repair_request_id ?? null,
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

  // ช่างสร้างใบขออะไหล่
  async create(dto: CreateSparePartRequestDto, technicianUserId: string) {
    const task = await this.repo.findTaskLite(dto.taskNo);
    if (!task) throw new NotFoundException('Repair task not found');
    if (task.technician_id !== technicianUserId) throw new ForbiddenException('You do not have permission for this task');
    if (task.task_status !== RepairTaskStatus.IN_PROGRESS) throw new BadRequestException('You can not request spare part for this task now');

    const partIds = dto.items.map((i) => String(i.partId));
    if (!partIds.length) throw new BadRequestException('No items');

    const parts = await this.repo.findPartsByIds(partIds);
    const pMap = new Map(parts.map((p) => [p.part_id, p]));
    const shortages: { partId: string; need: number; available: number }[] = [];
    for (const it of dto.items) {
      const p = pMap.get(String(it.partId));
      if (!p) throw new BadRequestException(`Part ${String(it.partId)} not found`);
      if (p.quantity < it.quantity) shortages.push({ partId: p.part_id, need: it.quantity, available: p.quantity });
    }

    return withTx(this.db, async (conn) => {
      const sprRes = await this.repo.insertSPRTx(conn, {
        status: SparePartRequestStatus.WAITING_FOR_APPROVE,
        requestedBy: technicianUserId,
        taskNo: dto.taskNo,
        repairRequestId: dto.repairRequestId,
      });
      const sprId = sprRes.insertId as number;

      for (const it of dto.items) {
        await this.repo.insertSPRItemTx(conn, { sprId, partId: String(it.partId), quantity: it.quantity });
      }

      await this.repo.updateTaskStatusTx(conn, dto.taskNo, RepairTaskStatus.WAITING_FOR_APPROVE).catch(() => null);

      let prObj: PurchaseRequest | undefined;
      if (shortages.length) {
        const prId = `${sprId}-${Date.now()}`;
        await this.repo.insertPurchaseRequestTx(conn, {
          prId,
          requestedBy: technicianUserId,
          status: PurchaseRequestStatus.WAITING_FOR_APPROVE,
          taskNo: dto.taskNo,
          repairRequestId: dto.repairRequestId,
        });
        for (const s of shortages) {
          const qty = Math.max(0, s.need - s.available);
          if (qty > 0) {
            await this.repo.insertPurchaseRequestItemTx(conn, { prId, partId: s.partId, quantity: qty });
          }
        }
        const prRow = await this.repo.selectPRTx(conn, prId);
        const prItems = await this.repo.selectPRItemsTx(conn, prId);
        prObj = this.toPRObj({ ...prRow!, items: prItems });
      }

      const spr = await this.repo.selectSPRByIdTx(conn, sprId);
      const items = await this.repo.selectSPRItemsTx(conn, sprId);
      const sprObj = this.toObj({ ...spr!, items });
      return prObj ? { sparePartRequest: sprObj, purchaseRequest: prObj, shortages } : { sparePartRequest: sprObj };
    });
  }

  // คลังอนุมัติและตัดสต๊อก
  async operate(dto: DecideSparePartRequestDto, storageUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, dto.sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.status !== SparePartRequestStatus.WAITING_FOR_APPROVE) {
        throw new BadRequestException('Request must be WAITING_FOR_APPROVE');
      }

      const items = await this.repo.selectSPRItemsTx(conn, spr.spare_part_request_id);

      for (const it of items) {
        const part = await this.repo.selectPartForUpdateTx(conn, it.part_id);
        if (!part || part.quantity < it.quantity) {
          throw new BadRequestException(`Insufficient stock for part ${it.part_id}`);
        }
        await this.repo.decrementPartQtyTx(conn, it.part_id, it.quantity);
      }

      await this.repo.setSPRApprovedTx(conn, spr.spare_part_request_id, storageUserId);

      const updated = await this.repo.selectSPRByIdTx(conn, spr.spare_part_request_id);
      const itemsWithPart = await this.repo.selectSPRItemsWithPartTx(conn, spr.spare_part_request_id);

      return this.toObj({
        ...updated!,
        items: itemsWithPart.map((it) =>
          this.toItemObj({
            ...it,
            part: it.p_part_id
              ? {
                  part_id: it.p_part_id,
                  part_name: it.p_part_name!,
                  unit: it.p_unit!,
                  available: it.p_avail!,
                  quantity: it.p_qty!,
                }
              : undefined,
          }),
        ),
      });
    });
  }

  // หัวหน้าแผนกซ่อมบำรุง reject
  async approve(dto: DecideSparePartRequestDto, storageUserId: string) {
    await this.repo.updateSPRReject(dto.sparePartRequestId, SparePartRequestStatus.APPROVE, storageUserId);
    const spr = await this.repo.findSPRById(dto.sparePartRequestId);
    const items = await this.repo.findSPRItems(dto.sparePartRequestId);
    return this.toObj({ ...spr!, items });
  }

  // หัวหน้าแผนกซ่อมบำรุง reject
  async reject(dto: DecideSparePartRequestDto, storageUserId: string) {
    await this.repo.updateSPRReject(dto.sparePartRequestId, SparePartRequestStatus.REJECT, storageUserId, dto.rejectReason ?? null);
    const spr = await this.repo.findSPRById(dto.sparePartRequestId);
    const items = await this.repo.findSPRItems(dto.sparePartRequestId);
    return this.toObj({ ...spr!, items });
  }

  // ดูรายการขออะไหล่ของ task
  async listByTask(taskNo: number) {
    const sprs = await this.repo.listSPRByTask(taskNo);
    if (!sprs.length) return [];
    const ids = sprs.map(s => s.spare_part_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findSPRItems(id)));
    const grouped = new Map<number, SPRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));
    return sprs.map(s => this.toObj({ ...s, items: grouped.get(s.spare_part_request_id) || [] }));
  }

  // รายละเอียดใบขออะไหล่ + ใบสั่งซื้อที่เกี่ยวข้อง
  async getDetail(id: number) {
    const spr = await this.repo.findSPRById(id);
    if (!spr) return null;

    const items = await this.repo.findSPRItems(id);
    const itemsWithPart = await (async () => {
      // ดึงพร้อม part ด้วย query เดียวจะดีกว่า แต่เพื่อเรียบง่ายใช้ map แบบ service ก็ได้
      // ถ้าต้องการ query เดียว ให้ย้ายมาใช้ selectSPRItemsWithPartTx/นอก tx เวอร์ชัน non-tx
      return items;
    })();

    const prs = await this.repo.getPRsByTaskOrRR(spr.task_no, spr.repair_request_id);
    let prItems: PRItemRow[] = [];
    if (prs.length) {
      prItems = await this.repo.getPRItemsByPRIds(prs.map(p => p.purchase_request_id));
    }
    const groupedPRItems: Record<string, PurchaseRequestItem[]> = {};
    for (const it of prItems) {
      (groupedPRItems[it.purchase_request_id] ||= []).push(this.toPRItemObj(it));
    }

    return this.toObj({
      ...spr,
      items: itemsWithPart.map((it) => this.toItemObj(it)),
      purchaseRequests: prs.map((p) => this.toPRObj({ ...p, items: groupedPRItems[p.purchase_request_id] || [] })),
    });
  }

  // ช่างรับของ → ปิดใบขอ และปล่อยสถานะ task ให้เดินต่อ
  async receive(dto: ReceiveSparePartRequestDto, technicianUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, dto.sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.requested_by !== technicianUserId) throw new ForbiddenException('Only the requester technician can receive parts');
      if (spr.status !== SparePartRequestStatus.APPROVE) {
        throw new BadRequestException('Request must be approved by storage before receiving');
      }

      await this.repo.setSPRDoneTx(conn, spr.spare_part_request_id);
      await this.repo.updateTaskStatusTx(conn, spr.task_no, RepairTaskStatus.IN_PROGRESS);

      const updated = await this.repo.selectSPRByIdTx(conn, spr.spare_part_request_id);
      const items = await this.repo.selectSPRItemsTx(conn, spr.spare_part_request_id);

      return { sparePartRequest: this.toObj({ ...updated!, items }) };
    });
  }
}
