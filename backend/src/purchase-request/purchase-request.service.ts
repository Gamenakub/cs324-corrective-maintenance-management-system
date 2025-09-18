import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';
import { withTx } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';

type PurchaseRequestItem = {
  purchaseRequestListId: number;
  partId: number;
  quantity: number;
  note: string | null;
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
  sparePartRequest?: {
    requestId: number;
    status: string;
  } | null;
};

type PRRow = {
  purchase_request_id: number;
  task_no: number | null;
  status: PurchaseRequestStatus;
  approved_by: number | null;
  reject_reason: string | null;
  created_at: Date;
  updated_at: Date;
};

type PRItemRow = {
  purchase_request_list_id: number;
  purchase_request_id: number;
  part_id: number;
  quantity: number;
  note: string | null;
};

type PartRow = {
  part_id: number;
  part_name: string;
  available: number;
  quantity: number;
  unit: string | null;
};

type SPRRow = {
  request_id: number;
  status: string;
  purchase_request_id?: number | null;
};

@Injectable()
export class PurchaseRequestService {
  constructor(private readonly db: DbService) {}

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
      ? { requestId: pr.sparePartRequest.request_id, status: pr.sparePartRequest.status }
      : null,
  });

  async approve(dto: DecidePurchaseRequestDto, approverUserId: number): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM purchase_request WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVE) {
      throw new BadRequestException('PR must be WAITING_FOR_APPROVE');
    }

    await this.db.exec(
      `UPDATE purchase_request
       SET status = ?, approved_by = ?, reject_reason = NULL, updated_at = NOW()
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.APPROVE, approverUserId, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
       FROM purchase_request WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async reject(dto: DecidePurchaseRequestDto, approverUserId: number): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM purchase_request WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status === PurchaseRequestStatus.RECEIVED) {
      throw new BadRequestException('Cannot reject a received PR');
    }

    await this.db.exec(
      `UPDATE purchase_request
       SET status = ?, approved_by = ?, reject_reason = ?, updated_at = NOW()
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.REJECT, approverUserId, dto.reason ?? null, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
       FROM purchase_request WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async markOrdered(dto: MarkOrderedDto, _buyerUserId: number): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM purchase_request WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVE) {
      throw new BadRequestException('PR must be APPROVE before ORDERED');
    }

    await this.db.exec(
      `UPDATE purchase_request
       SET status = ?, updated_at = NOW()
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.ORDERED, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
       FROM purchase_request WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async receive(dto: ReceivePurchaseRequestDto, _receiverUserId: number): Promise<PurchaseRequest> {
    return withTx(this.db, async (conn) => {
      const prs = await queryRowsTx<PRRow>(
        conn,
        `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
         FROM purchase_request WHERE purchase_request_id = ? FOR UPDATE`,
        [dto.purchaseRequestId],
      );
      const pr = prs[0];
      if (!pr) throw new NotFoundException('PurchaseRequest not found');
      if (pr.status !== PurchaseRequestStatus.ORDERED) {
        throw new BadRequestException('PR must be ORDERED to receive');
      }

      const items = await queryRowsTx<PRItemRow>(
        conn,
        `SELECT purchase_request_list_id, purchase_request_id, part_id, quantity, note
         FROM purchase_request_list
         WHERE purchase_request_id = ?`,
        [pr.purchase_request_id],
      );

      for (const it of items) {
        await execTx(
          conn,
          `UPDATE spare_part
             SET available = available + ?, quantity = quantity + ?
           WHERE part_id = ?`,
          [it.quantity, it.quantity, it.part_id],
        );
      }

      await execTx(
        conn,
        `UPDATE purchase_request
           SET status = ?, updated_at = NOW()
         WHERE purchase_request_id = ?`,
        [PurchaseRequestStatus.RECEIVED, pr.purchase_request_id],
      );

      const [updated] = await queryRowsTx<PRRow>(
        conn,
        `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
         FROM purchase_request WHERE purchase_request_id = ?`,
        [pr.purchase_request_id],
      );

      return this.toObj(updated);
    });
  }

  async listByTask(taskNo: number): Promise<PurchaseRequest[]> {
    const prs = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
       FROM purchase_request
       WHERE task_no = ?
       ORDER BY purchase_request_id DESC`,
      [taskNo],
    );

    if (!prs.length) return [];

    const ids = prs.map((p) => p.purchase_request_id);
    const placeholders = ids.map(() => '?').join(',');

    const items = await this.db.queryRows<PRItemRow>(
      `SELECT purchase_request_list_id, purchase_request_id, part_id, quantity, note
       FROM purchase_request_list
       WHERE purchase_request_id IN (${placeholders})`,
      ids,
    );

    const grouped: Record<number, PRItemRow[]> = {};
    for (const it of items) {
      (grouped[it.purchase_request_id] ||= []).push(it);
    }

    return prs.map((p) =>
      this.toObj({
        ...p,
        items: (grouped[p.purchase_request_id] || []).map((it) => this.toItemObj(it)),
      }),
    );
  }

  async getDetail(id: number): Promise<PurchaseRequest | null> {
    const rows = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, task_no, status, approved_by, reject_reason, created_at, updated_at
       FROM purchase_request WHERE purchase_request_id = ? LIMIT 1`,
      [id],
    );
    const pr = rows[0];
    if (!pr) return null;

    const items = await this.db.queryRows<
      PRItemRow & { part_part_id?: number; part_part_name?: string; part_available?: number; part_quantity?: number; part_unit?: string | null }
    >(
      `SELECT
         l.purchase_request_list_id,
         l.purchase_request_id,
         l.part_id,
         l.quantity,
         l.note,
         p.part_id      AS part_part_id,
         p.part_name    AS part_part_name,
         p.available    AS part_available,
         p.quantity     AS part_quantity,
         p.unit         AS part_unit
       FROM purchase_request_list l
       LEFT JOIN spare_part p ON p.part_id = l.part_id
       WHERE l.purchase_request_id = ?`,
      [id],
    );

    const sprRows = await this.db.queryRows<SPRRow>(
      `SELECT request_id, status
       FROM spare_part_request
       WHERE purchase_request_id = ? LIMIT 1`,
      [id],
    );

    const prObj = this.toObj({
      ...pr,
      items: items.map((it) =>
        this.toItemObj({
          ...it,
          part: it.part_part_id
            ? {
                part_id: it.part_part_id,
                part_name: it.part_part_name!,
                available: it.part_available!,
                quantity: it.part_quantity!,
                unit: it.part_unit ?? null,
              }
            : undefined,
        }),
      ),
      sparePartRequest: sprRows[0]
        ? { request_id: sprRows[0].request_id, status: sprRows[0].status }
        : null,
    });

    return prObj;
  }
}
