import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';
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

type SPRRow = {
  spare_part_request_id: number;
  request_date: Date;
  status: string;
  requested_by: number;
  approved_by: number | null;
  task_no: number;
  repair_request_id: number;
};

type SPRItemRow = {
  spare_part_request_list_id: number;
  spare_part_request_id: number;
  part_id: number;
  quantity: number;
};

type PRRow = {
  purchase_request_id: number;
  status: string;
  task_no: number | null;
  repair_request_id: number | null;
  spare_part_request_id: number | null;
};

type PRItemRow = {
  purchase_request_list_id: number;
  purchase_request_id: number;
  part_id: number;
  quantity: number;
};

type PartRow = {
  part_id: number;
  part_name: string;
  unit: string | null;
  available: number;
  quantity: number;
};

@Injectable()
export class SparePartRequestService {
  constructor(private readonly db: DbService) {}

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

  async create(dto: CreateSparePartRequestDto, technicianUserId: number) {
    const tasks = await this.db.queryRows<{ task_no: number; technician_id: number; task_status: string }>(
      `SELECT task_no, technician_id, task_status FROM repair_task WHERE task_no = ? LIMIT 1`,
      [dto.taskNo],
    );
    const task = tasks[0];
    if (!task) throw new NotFoundException('Repair task not found');
    if (task.technician_id !== technicianUserId) throw new ForbiddenException('You do not have permission for this task');
    if (task.task_status !== RepairTaskStatus.IN_PROGRESS) throw new BadRequestException('You can not request spare part for this task now');

    const partIds = dto.items.map((i) => i.partId);
    if (!partIds.length) throw new BadRequestException('No items');

    const placeholders = partIds.map(() => '?').join(',');
    const parts = await this.db.queryRows<PartRow>(
      `SELECT part_id, part_name, unit, available, quantity FROM spare_part WHERE part_id IN (${placeholders})`,
      partIds,
    );
    const pMap = new Map(parts.map((p) => [p.part_id, p]));
    const shortages: { partId: number; need: number; available: number }[] = [];
    for (const it of dto.items) {
      const p = pMap.get(it.partId);
      if (!p) throw new BadRequestException(`Part ${it.partId} not found`);
      if (p.available < it.quantity) shortages.push({ partId: it.partId, need: it.quantity, available: p.available });
    }

    return withTx(this.db, async (conn) => {
      const sprRes = await execTx(
        conn,
        `INSERT INTO spare_part_request
           (request_date, status, requested_by, task_no, repair_request_id)
         VALUES (NOW(), ?, ?, ?, ?)`,
        [SparePartRequestStatus.WAITING_FOR_APPROVE, technicianUserId, dto.taskNo, dto.repairRequestId],
      );

      const sprId = sprRes.insertId;

      for (const it of dto.items) {
        await execTx(
          conn,
          `INSERT INTO spare_part_request_list
             (spare_part_request_id, part_id, quantity)
           VALUES (?, ?, ?)`,
          [sprId, it.partId, it.quantity],
        );
      }

      await execTx(
        conn,
        `UPDATE repair_task SET task_status = ? WHERE task_no = ?`,
        [RepairTaskStatus.WAITING_FOR_APPROVE, dto.taskNo],
      ).catch(() => null);

      let prObj: PurchaseRequest | undefined;
      if (shortages.length) {
        const prRes = await execTx(
          conn,
          `INSERT INTO purchase_request
             (requested_by, status, task_no, repair_request_id, spare_part_request_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
          [technicianUserId, PurchaseRequestStatus.WAITING_FOR_APPROVE, dto.taskNo, dto.repairRequestId, sprId],
        );
        const prId = prRes.insertId;

        for (const s of shortages) {
          const qty = Math.max(0, s.need - s.available);
          if (qty > 0) {
            await execTx(
              conn,
              `INSERT INTO purchase_request_list
                 (purchase_request_id, part_id, quantity)
               VALUES (?, ?, ?)`,
              [prId, s.partId, qty],
            );
          }
        }

        const [prRow] = await queryRowsTx<PRRow>(
          conn,
          `SELECT purchase_request_id, status, task_no, repair_request_id, spare_part_request_id
           FROM purchase_request WHERE purchase_request_id = ?`,
          [prId],
        );
        const prItems = await queryRowsTx<PRItemRow>(
          conn,
          `SELECT purchase_request_list_id, purchase_request_id, part_id, quantity
           FROM purchase_request_list WHERE purchase_request_id = ?`,
          [prId],
        );
        prObj = this.toPRObj({ ...prRow, items: prItems });
      }

      const [spr] = await queryRowsTx<SPRRow>(
        conn,
        `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
         FROM spare_part_request WHERE spare_part_request_id = ?`,
        [sprId],
      );
      const items = await queryRowsTx<SPRItemRow>(
        conn,
        `SELECT spare_part_request_list_id, spare_part_request_id, part_id, quantity
         FROM spare_part_request_list WHERE spare_part_request_id = ?`,
        [sprId],
      );

      const sprObj = this.toObj({ ...spr, items });
      return prObj ? { sparePartRequest: sprObj, purchaseRequest: prObj, shortages } : { sparePartRequest: sprObj };
    });
  }

  async approve(dto: DecideSparePartRequestDto, storageUserId: number): Promise<SparePartRequest> {
    return withTx(this.db, async (conn) => {
      const sprs = await queryRowsTx<SPRRow>(
        conn,
        `SELECT spare_part_request_id, status, requested_by, approved_by, task_no, repair_request_id, request_date
         FROM spare_part_request WHERE spare_part_request_id = ? FOR UPDATE`,
        [dto.sparePartRequestId],
      );
      const spr = sprs[0];
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.status !== SparePartRequestStatus.WAITING_FOR_APPROVE) {
        throw new BadRequestException('Request must be WAITING_FOR_APPROVE');
      }

      const items = await queryRowsTx<SPRItemRow>(
        conn,
        `SELECT spare_part_request_list_id, spare_part_request_id, part_id, quantity
         FROM spare_part_request_list WHERE spare_part_request_id = ?`,
        [spr.spare_part_request_id],
      );

      for (const it of items) {
        const parts = await queryRowsTx<PartRow>(
          conn,
          `SELECT part_id, available, quantity FROM spare_part WHERE part_id = ? FOR UPDATE`,
          [it.part_id],
        );
        const part = parts[0];
        if (!part || part.available < it.quantity) {
          throw new BadRequestException(`Insufficient stock for part ${it.part_id}`);
        }
        await execTx(
          conn,
          `UPDATE spare_part
             SET available = available - ?, quantity = quantity - ?
           WHERE part_id = ?`,
          [it.quantity, it.quantity, it.part_id],
        );
      }

      await execTx(
        conn,
        `UPDATE spare_part_request
           SET status = ?, approved_by = ?
         WHERE spare_part_request_id = ?`,
        [SparePartRequestStatus.APPROVE, storageUserId, spr.spare_part_request_id],
      );

      const [updated] = await queryRowsTx<SPRRow>(
        conn,
        `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
         FROM spare_part_request WHERE spare_part_request_id = ?`,
        [spr.spare_part_request_id],
      );

      const items2 = await queryRowsTx<
        SPRItemRow & { p_part_id?: number; p_part_name?: string; p_unit?: string | null; p_avail?: number; p_qty?: number }
      >(
        conn,
        `SELECT
           l.spare_part_request_list_id,
           l.spare_part_request_id,
           l.part_id,
           l.quantity,
           p.part_id   AS p_part_id,
           p.part_name AS p_part_name,
           p.unit      AS p_unit,
           p.available AS p_avail,
           p.quantity  AS p_qty
         FROM spare_part_request_list l
         LEFT JOIN spare_part p ON p.part_id = l.part_id
         WHERE l.spare_part_request_id = ?`,
        [spr.spare_part_request_id],
      );

      return this.toObj({
        ...updated,
        items: items2.map((it) =>
          this.toItemObj({
            ...it,
            part: it.p_part_id
              ? {
                  part_id: it.p_part_id,
                  part_name: it.p_part_name!,
                  unit: it.p_unit ?? null,
                  available: it.p_avail!,
                  quantity: it.p_qty!,
                }
              : undefined,
          }),
        ),
      });
    });
  }

  async reject(dto: DecideSparePartRequestDto, storageUserId: number): Promise<SparePartRequest> {
    await this.db.exec(
      `UPDATE spare_part_request
         SET status = ?, approved_by = ?, reject_reason = ?
       WHERE spare_part_request_id = ?`,
      [SparePartRequestStatus.REJECT, storageUserId, dto.rejectReason ?? null, dto.sparePartRequestId],
    );

    const [spr] = await this.db.queryRows<SPRRow>(
      `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
       FROM spare_part_request WHERE spare_part_request_id = ?`,
      [dto.sparePartRequestId],
    );

    const items = await this.db.queryRows<SPRItemRow>(
      `SELECT spare_part_request_list_id, spare_part_request_id, part_id, quantity
       FROM spare_part_request_list WHERE spare_part_request_id = ?`,
      [dto.sparePartRequestId],
    );

    return this.toObj({ ...spr, items });
  }

  async listByTask(taskNo: number): Promise<SparePartRequest[]> {
    const sprs = await this.db.queryRows<SPRRow>(
      `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
       FROM spare_part_request
       WHERE task_no = ?
       ORDER BY spare_part_request_id DESC`,
      [taskNo],
    );
    if (!sprs.length) return [];

    const ids = sprs.map((s) => s.spare_part_request_id);
    const placeholders = ids.map(() => '?').join(',');
    const items = await this.db.queryRows<SPRItemRow>(
      `SELECT spare_part_request_list_id, spare_part_request_id, part_id, quantity
       FROM spare_part_request_list
       WHERE spare_part_request_id IN (${placeholders})`,
      ids,
    );

    const grouped: Record<number, SPRItemRow[]> = {};
    for (const it of items) (grouped[it.spare_part_request_id] ||= []).push(it);

    return sprs.map((s) => this.toObj({ ...s, items: grouped[s.spare_part_request_id] || [] }));
  }

  async getDetail(id: number): Promise<SparePartRequest | null> {
    const rows = await this.db.queryRows<SPRRow>(
      `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
       FROM spare_part_request WHERE spare_part_request_id = ? LIMIT 1`,
      [id],
    );
    const spr = rows[0];
    if (!spr) return null;

    const items = await this.db.queryRows<
      SPRItemRow & { p_part_id?: number; p_part_name?: string; p_unit?: string | null; p_avail?: number; p_qty?: number }
    >(
      `SELECT
         l.spare_part_request_list_id,
         l.spare_part_request_id,
         l.part_id,
         l.quantity,
         p.part_id   AS p_part_id,
         p.part_name AS p_part_name,
         p.unit      AS p_unit,
         p.available AS p_avail,
         p.quantity  AS p_qty
       FROM spare_part_request_list l
       LEFT JOIN spare_part p ON p.part_id = l.part_id
       WHERE l.spare_part_request_id = ?`,
      [id],
    );

    const prs = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, status, task_no, repair_request_id, spare_part_request_id
       FROM purchase_request WHERE spare_part_request_id = ?`,
      [id],
    );
    let prItems: PRItemRow[] = [];
    if (prs.length) {
      const prIds = prs.map((p) => p.purchase_request_id);
      const ph = prIds.map(() => '?').join(',');
      prItems = await this.db.queryRows<PRItemRow>(
        `SELECT purchase_request_list_id, purchase_request_id, part_id, quantity
         FROM purchase_request_list WHERE purchase_request_id IN (${ph})`,
        prIds,
      );
    }
    const prGrouped: Record<number, PRItemRow[]> = {};
    for (const it of prItems) (prGrouped[it.purchase_request_id] ||= []).push(it);

    return this.toObj({
      ...spr,
      items: items.map((it) =>
        this.toItemObj({
          ...it,
          part: it.p_part_id
            ? {
                part_id: it.p_part_id,
                part_name: it.p_part_name!,
                unit: it.p_unit ?? null,
                available: it.p_avail!,
                quantity: it.p_qty!,
              }
            : undefined,
        }),
      ),
      purchaseRequests: prs.map((p) => this.toPRObj({ ...p, items: prGrouped[p.purchase_request_id] || [] })),
    });
  }

  async receive(dto: ReceiveSparePartRequestDto, technicianUserId: number): Promise<{ sparePartRequest: SparePartRequest }> {
    return withTx(this.db, async (conn) => {
      const rows = await queryRowsTx<Pick<SPRRow, 'spare_part_request_id' | 'requested_by' | 'status' | 'task_no'>>(
        conn,
        `SELECT spare_part_request_id, requested_by, status, task_no
         FROM spare_part_request WHERE spare_part_request_id = ? FOR UPDATE`,
        [dto.sparePartRequestId],
      );
      const spr = rows[0];
      if (!spr) throw new NotFoundException('SparePartRequest not found');
      if (spr.requested_by !== technicianUserId) throw new ForbiddenException('Only the requester technician can receive parts');
      if (spr.status !== SparePartRequestStatus.APPROVE) {
        throw new BadRequestException('Request must be approved by storage before receiving');
      }

      await execTx(
        conn,
        `UPDATE spare_part_request
           SET status = ?
         WHERE spare_part_request_id = ?`,
        [SparePartRequestStatus.DONE, spr.spare_part_request_id],
      );

      await execTx(
        conn,
        `UPDATE repair_task SET task_status = ? WHERE task_no = ?`,
        [RepairTaskStatus.IN_PROGRESS, spr.task_no],
      );

      const [updated] = await queryRowsTx<SPRRow>(
        conn,
        `SELECT spare_part_request_id, request_date, status, requested_by, approved_by, task_no, repair_request_id
         FROM spare_part_request WHERE spare_part_request_id = ?`,
        [spr.spare_part_request_id],
      );

      const items = await queryRowsTx<SPRItemRow>(
        conn,
        `SELECT spare_part_request_list_id, spare_part_request_id, part_id, quantity
         FROM spare_part_request_list WHERE spare_part_request_id = ?`,
        [spr.spare_part_request_id],
      );

      return { sparePartRequest: this.toObj({ ...updated, items }) };
    });
  }
}
