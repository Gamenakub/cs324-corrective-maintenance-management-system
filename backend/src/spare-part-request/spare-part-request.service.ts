import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { SparePartRequestStatus } from './enums/spare-part-request-status.enum';
import { RepairTaskStatus } from '../repair-task/enums/repair-task-status.enum';
import { PurchaseRequestStatus } from 'src/purchase-request/enums/purchase-request.enum';
import {
  SparePartRequestRepository, SPRItemRow, PRItemRow,
} from './spare-part-request.repository';
import { PurchaseRequest, PurchaseRequestItem } from './dto/pr-response.dto';
import { SparePartRequest, SparePartRequestItem } from './dto/spr-response.dto';

@Injectable()
export class SparePartRequestService {
  constructor(
    private readonly db: DbService,
    private readonly repo: SparePartRequestRepository,
  ) { }

  private toItemObj = (it: any): SparePartRequestItem => ({
    partId: it.part_id ?? it.partId,
    partName: it.part_name ?? it.partName,
    quantity: it.quantity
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
    consideredBy: spr.considered_by ?? null,
    taskNo: spr.task_no,
    repairRequestId: spr.repair_request_id,
    parts: spr.items ? spr.items.map(this.toItemObj) : undefined,
    purchaseRequestId: spr.purchaseRequestId ?? spr.purchase_request_id,
    rejectedReason: spr.rejected_reason ?? spr.rejectedReason,
  });

  // ช่างสร้างใบขออะไหล่
  async create(dto: CreateSparePartRequestDto, technicianUserId: string) {
    const task = await this.repo.findTaskByTaskNo(dto.taskNo);
    if (!task) throw new NotFoundException('Repair task not found');
    if (task.technician_id !== technicianUserId) throw new ForbiddenException('You do not have permission for this task');
    if (task.task_status !== RepairTaskStatus.IN_PROGRESS) throw new BadRequestException('You can not request spare part for this task now');

    const partIds = dto.items.map((i) => Number(i.partId));
    if (!partIds.length) throw new BadRequestException('No items');

    const parts = await this.repo.findPartsByIds(partIds);
    const pMap = new Map(parts.map((p) => [p.part_id, p]));
    const shortages: { partId: number; need: number; available: number }[] = [];
    for (const it of dto.items) {
      const p = pMap.get(Number(it.partId));
      if (!p) throw new BadRequestException(`Part ${it.partId} not found`);
      if (p.quantity < it.quantity) shortages.push({ partId: p.part_id, need: it.quantity, available: p.quantity });
    }

    return withTx(this.db, async (conn) => {
      const sprRes = await this.repo.insertSPRTx(conn, {
        status: SparePartRequestStatus.NEW,
        requestedBy: technicianUserId,
        taskNo: dto.taskNo,
        repairRequestId: dto.repairRequestId,
      });
      const sprId = sprRes.insertId as number;

      for (const it of dto.items) {
        await this.repo.insertSPRItemTx(conn, { sprId, partId: Number(it.partId), quantity: it.quantity });
      }

      await this.repo.updateTaskStatusTx(conn, dto.taskNo, RepairTaskStatus.WAITING_FOR_REQUEST);

      let prObj: PurchaseRequest | undefined;
      if (shortages.length) {
        await this.repo.insertPurchaseRequestTx(conn, {
          requestedBy: technicianUserId,
          status: PurchaseRequestStatus.NEW,
          taskNo: dto.taskNo,
          repairRequestId: dto.repairRequestId,
          sparePartRequestId: sprId
        });
        const prId = await this.repo.getLastInsertedPurchaseIdTx(conn);
        for (const s of shortages) {
          const qty = Math.max(0, s.need - s.available);
          if (qty > 0) {
            await this.repo.insertPurchaseRequestItemTx(conn, { prId, partId: s.partId, quantity: qty });
          }
        }

        const prRow = await this.repo.selectPRTx(conn, prId);
        if (prRow)
          await this.repo.insertStatusLogTx(
            conn,
            dto.taskNo,
            prRow.repair_request_id,
            `สถานะคำขอซื้ออะไหล่: คำขอใหม่`,
          );
        const prItems = await this.repo.selectPRItemsTx(conn, prId);
        prObj = this.toPRObj({ ...prRow!, items: prItems });
        await this.repo.updateTaskStatusTx(conn, dto.taskNo, RepairTaskStatus.WAITING_FOR_PURCHASE);
      }

      const spr = await this.repo.selectSPRByIdTx(conn, sprId);
      if (spr)
        await this.repo.insertStatusLogTx(
          conn,
          dto.taskNo,
          spr.repair_request_id,
          `สถานะคำขอเบิกอะไหล่: คำขอใหม่`,
        );
      const items = await this.repo.selectSPRItemsTx(conn, sprId);
      const sprObj = this.toObj({ ...spr!, items });
      return prObj ? { sparePartRequest: sprObj, purchaseRequest: prObj, shortages } : { sparePartRequest: sprObj };
    });
  }

  // คลังอนุมัติและตัดสต๊อก
  async operate(sparePartRequestId: number, storageUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.status !== SparePartRequestStatus.IN_PROGRESS) {
        throw new BadRequestException('Request must be APPROVED');
      }
      const items = await this.repo.selectSPRItemsTx(conn, spr.spare_part_request_id);

      for (const it of items) {
        const part = await this.repo.selectPartForUpdateTx(conn, it.part_id);
        if (!part || part.quantity < it.quantity) {
          throw new BadRequestException(`Insufficient stock for part ${it.part_id}`);
        }
        await this.repo.decrementPartQtyTx(conn, it.part_id, it.quantity);
      }

      await this.repo.setSPRPendingTx(conn, spr.spare_part_request_id, storageUserId);
      await this.repo.insertStatusLogTx(
        conn,
        spr.task_no,
        spr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: พร้อมเบิก`,
      );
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

  // หัวหน้าแผนกซ่อมบำรุงอนุมัติและลด available ของอะไหล่
  async approve(sparePartRequestId: number, approverUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');

      if (spr.status !== SparePartRequestStatus.NEW) {
        throw new BadRequestException('Request must be NEW before approval');
      }

      const items = await this.repo.selectSPRItemsTx(conn, spr.spare_part_request_id);

      for (const it of items) {
        const part = await this.repo.selectPartForUpdateTx(conn, it.part_id);
        if (!part) throw new NotFoundException(`Part ${it.part_id} not found`);
        const newAvailable = Math.max(0, part.available - it.quantity);
        await this.repo.updatePartAvailableTx(conn, it.part_id, newAvailable);
      }

      await this.repo.updateSPRStatusTx(conn, spr.spare_part_request_id, SparePartRequestStatus.APPROVED, approverUserId);
      await this.repo.insertStatusLogTx(
        conn,
        spr.task_no,
        spr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: อนุมัติแล้ว`,
      );
      const updated = await this.repo.selectSPRByIdTx(conn, spr.spare_part_request_id);
      const itemsWithPart = await this.repo.selectSPRItemsWithPartTx(conn, spr.spare_part_request_id);

      return this.toObj({ ...updated!, items: itemsWithPart });
    });
  }


  async reject(dto: DecideSparePartRequestDto, storageUserId: string) {
    await this.repo.updateSPRStatus(dto.sparePartRequestId, SparePartRequestStatus.REJECTED, storageUserId, dto.rejectedReason ?? null);
    const spr = await this.repo.findSPRById(dto.sparePartRequestId);
    await this.repo.updateTaskStatus(spr!.task_no, RepairTaskStatus.IN_PROGRESS);
    if (spr?.task_no) {
      await this.repo.insertStatusLog(
        spr.task_no,
        spr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: ไม่อนุมัติ`,
        dto.rejectedReason
      );
    } else {
      throw new NotFoundException(`Spare part request id not found`);
    }

    const items = await this.repo.findSPRItems(dto.sparePartRequestId);
    return this.toObj({ ...spr!, items });
  }

  async list() {
    const sprs = await this.repo.findAll();
    if (!sprs.length) return [];

    const ids = sprs.map(s => s.spare_part_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findSPRItems(id)));
    const grouped = new Map<number, SPRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));

    return sprs.map(s => this.toObj({ ...s, items: grouped.get(s.spare_part_request_id) || [] }));
  }

  //ดูรายการขออะไหล่ของ task
  async listByTask(taskNo: number) {
    const sprs = await this.repo.listSPRByTask(taskNo);
    if (!sprs.length) return [];
    const ids = sprs.map(s => s.spare_part_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findSPRItems(id)));
    const grouped = new Map<number, SPRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));
    return sprs.map(s => this.toObj({ ...s, items: grouped.get(s.spare_part_request_id) || [] }));
  }

  async getMySPR(userId: number) {
    const sprs = await this.repo.listSPRByUserId(userId);
    if (!sprs.length) return [];
    const ids = sprs.map(s => s.spare_part_request_id);
    const allItems = await Promise.all(ids.map(id => this.repo.findSPRItems(id)));
    const grouped = new Map<number, SPRItemRow[]>();
    ids.forEach((id, i) => grouped.set(id, allItems[i]));
    return sprs.map(s => this.toObj({ ...s, items: grouped.get(s.spare_part_request_id) || [] }));
  }

  // รายละเอียดใบขออะไหล่
  async getDetail(id: number) {
    const spr = await this.repo.findSPRById(id);
    if (!spr) return null;
    const items = await this.repo.findSPRItems(id);
    return this.toObj({
      ...spr,
      items: items.map((it) => this.toItemObj(it)),
    });
  }

  // คลังเปลี่ยนสถานะใบขออะไหล่เป็น READY (พร้อมเบิก)
  async markInProgress(sparePartRequestId: number, storageUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');

      if (spr.status !== SparePartRequestStatus.APPROVED) {
        throw new BadRequestException('SparePartRequest must be APPROVED before marking READY');
      }

      // ✅ อัปเดตสถานะใบขออะไหล่เป็น READY
      await this.repo.setSPRInProgressTx(conn, spr.spare_part_request_id, storageUserId);

      // ✅ เพิ่ม log สถานะ
      await this.repo.insertStatusLogTx(
        conn,
        spr.task_no,
        spr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: พร้อมเบิก`,
      );

      const updated = await this.repo.selectSPRByIdTx(conn, spr.spare_part_request_id);
      const items = await this.repo.selectSPRItemsWithPartTx(conn, spr.spare_part_request_id);
      return this.toObj({ ...updated!, items });
    });
  }


  //ช่างรับของ ปิดใบขอ และปล่อยสถานะ task
  async receive(sparePartRequestId: number, technicianUserId: string) {
    return withTx(this.db, async (conn) => {
      const spr = await this.repo.selectSPRForUpdateTx(conn, sparePartRequestId);
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.requested_by !== technicianUserId) throw new ForbiddenException('Only the requester technician can receive parts');
      if (spr.status !== SparePartRequestStatus.READY) {
        throw new BadRequestException('Request must be approved by storage before receiving');
      }

      await this.repo.setSPRDoneTx(conn, spr.spare_part_request_id);
      await this.repo.updateTaskStatusTx(conn, spr.task_no, RepairTaskStatus.IN_PROGRESS);
      await this.repo.insertStatusLogTx(
        conn,
        spr.task_no,
        spr.repair_request_id,
        `สถานะคำขอเบิกอะไหล่: เบิกเรียบร้อยแล้ว`,
      );
      const updated = await this.repo.selectSPRByIdTx(conn, spr.spare_part_request_id);
      const items = await this.repo.selectSPRItemsTx(conn, spr.spare_part_request_id);

      return { sparePartRequest: this.toObj({ ...updated!, items }) };
    });
  }
}