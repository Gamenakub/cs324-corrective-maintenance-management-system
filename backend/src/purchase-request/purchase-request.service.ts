import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { PurchaseRequestStatus } from './enums/purchase-request.enum';
import { withTx } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';

// --- Types mapped to DB schema exactly ---

type PurchaseRequestItem = {
  // ไม่มี id แยกในตาราง list → ใช้คีย์ร่วมแทน
  purchaseRequestId: string;
  partId: string;
  quantity: number;
  // note ไม่มีในสคีมา → เอาออก
  part?: {
    partId: string;
    partName: string;
    // available เป็น boolean (tinyint) ใน DB → map เป็น number | boolean ก็ได้ แต่เราไม่เพิ่มมันตอนรับของ
    available: 0 | 1;
    quantity: number;
    unit: string; // not null ใน DB
  };
};

type PurchaseRequest = {
  purchaseRequestId: string;
  taskNo: number | null;
  status: PurchaseRequestStatus | string; // DB เป็น varchar(20)
  approvedBy: string | null;
  rejectedReason: string | null; // ชื่อคอลัมน์ใน DB คือ rejected_reason
  requestDate: Date;
  // created_at / updated_at ไม่มีใน DB → เอาออก
  items?: PurchaseRequestItem[];
  // sparePartRequest ความสัมพันธ์ตรง ๆ ไม่มีคอลัมน์โยง → เอาออก
};

// Rows that reflect DB columns
type PRRow = {
  purchase_request_id: string;
  requested_by: string;
  request_date: Date;
  status: string;
  rejected_reason: string | null;
  approved_by: string | null;
  task_no: number | null;
  repair_request_id: number | null;
  comment: string | null;
};

type PRItemRow = {
  purchase_request_id: string;
  part_id: string;
  quantity: number;
};

type PartRow = {
  part_id: string;
  part_name: string;
  unit: string;
  quantity: number;
  available: 0 | 1;
};

@Injectable()
export class PurchaseRequestService {
  constructor(private readonly db: DbService) {}

  private toItemObj = (it: any): PurchaseRequestItem => ({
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
  });

  private toObj = (pr: any): PurchaseRequest => ({
    purchaseRequestId: pr.purchase_request_id,
    taskNo: pr.task_no ?? null,
    status: pr.status,
    approvedBy: pr.approved_by ?? null,
    rejectedReason: pr.rejected_reason ?? null,
    requestDate: pr.request_date,
    items: pr.items ? pr.items.map(this.toItemObj) : undefined,
  });

  // --- Actions ---

  // approverUserId เป็น user_id (varchar) ใน DB → ใช้ string
  async approve(dto: DecidePurchaseRequestDto, approverUserId: string): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.WAITING_FOR_APPROVE) {
      throw new BadRequestException('PR must be WAITING_FOR_APPROVE');
    }

    await this.db.exec(
      `UPDATE Spare_Part_Purchase
       SET status = ?, approved_by = ?, rejected_reason = NULL
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.APPROVE, approverUserId, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async reject(dto: DecidePurchaseRequestDto, approverUserId: string): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status === PurchaseRequestStatus.RECEIVED) {
      throw new BadRequestException('Cannot reject a received PR');
    }

    await this.db.exec(
      `UPDATE Spare_Part_Purchase
       SET status = ?, approved_by = ?, rejected_reason = ?
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.REJECT, approverUserId, dto.reason ?? null, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async markOrdered(dto: MarkOrderedDto, _buyerUserId: string): Promise<PurchaseRequest> {
    const rows = await this.db.queryRows<Pick<PRRow, 'purchase_request_id' | 'status'>>(
      `SELECT purchase_request_id, status FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [dto.purchaseRequestId],
    );
    const pr = rows[0];
    if (!pr) throw new NotFoundException('PurchaseRequest not found');
    if (pr.status !== PurchaseRequestStatus.APPROVE) {
      throw new BadRequestException('PR must be APPROVE before ORDERED');
    }

    await this.db.exec(
      `UPDATE Spare_Part_Purchase
       SET status = ?
       WHERE purchase_request_id = ?`,
      [PurchaseRequestStatus.ORDERED, pr.purchase_request_id],
    );

    const [updated] = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ?`,
      [pr.purchase_request_id],
    );

    return this.toObj(updated);
  }

  async receive(dto: ReceivePurchaseRequestDto, _receiverUserId: string): Promise<PurchaseRequest> {
    return withTx(this.db, async (conn) => {
      const prs = await queryRowsTx<PRRow>(
        conn,
        `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
         FROM Spare_Part_Purchase WHERE purchase_request_id = ? FOR UPDATE`,
        [dto.purchaseRequestId],
      );
      const pr = prs[0];
      if (!pr) throw new NotFoundException('PurchaseRequest not found');
      if (pr.status !== PurchaseRequestStatus.ORDERED) {
        throw new BadRequestException('PR must be ORDERED to receive');
      }

      const items = await queryRowsTx<PRItemRow>(
        conn,
        `SELECT purchase_request_id, part_id, quantity
         FROM Spare_Part_Purchase_List
         WHERE purchase_request_id = ?`,
        [pr.purchase_request_id],
      );

      for (const it of items) {
        // เพิ่มเฉพาะ quantity; available เป็น flag (ไม่ใช่ยอดคงเหลือ)
        await execTx(
          conn,
          `UPDATE Spare_Part
             SET quantity = quantity + ?
           WHERE part_id = ?`,
          [it.quantity, it.part_id],
        );
      }

      await execTx(
        conn,
        `UPDATE Spare_Part_Purchase
           SET status = ?
         WHERE purchase_request_id = ?`,
        [PurchaseRequestStatus.RECEIVED, pr.purchase_request_id],
      );

      const [updated] = await queryRowsTx<PRRow>(
        conn,
        `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
         FROM Spare_Part_Purchase WHERE purchase_request_id = ?`,
        [pr.purchase_request_id],
      );

      return this.toObj(updated);
    });
  }

  async listByTask(taskNo: number): Promise<PurchaseRequest[]> {
    const prs = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase
       WHERE task_no = ?
       ORDER BY purchase_request_id DESC`,
      [taskNo],
    );

    if (!prs.length) return [];

    const ids = prs.map((p) => p.purchase_request_id);
    const placeholders = ids.map(() => '?').join(',');

    const items = await this.db.queryRows<PRItemRow>(
      `SELECT purchase_request_id, part_id, quantity
       FROM Spare_Part_Purchase_List
       WHERE purchase_request_id IN (${placeholders})`,
      ids,
    );

    // ดึงรายละเอียดอะไหล่ (เติมชื่อ/หน่วย/สต๊อกปัจจุบัน)
    const partIds = Array.from(new Set(items.map((i) => i.part_id)));
    const partPlaceholders = partIds.map(() => '?').join(',');
    const parts = partIds.length
      ? await this.db.queryRows<PartRow>(
          `SELECT part_id, part_name, unit, quantity, available
           FROM Spare_Part
           WHERE part_id IN (${partPlaceholders})`,
          partIds,
        )
      : [];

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

  async getDetail(id: string): Promise<PurchaseRequest | null> {
    const rows = await this.db.queryRows<PRRow>(
      `SELECT purchase_request_id, requested_by, request_date, status, rejected_reason, approved_by, task_no, repair_request_id, comment
       FROM Spare_Part_Purchase WHERE purchase_request_id = ? LIMIT 1`,
      [id],
    );
    const pr = rows[0];
    if (!pr) return null;

    const items = await this.db.queryRows<
      PRItemRow & {
        part_part_id?: string;
        part_part_name?: string;
        part_available?: 0 | 1;
        part_quantity?: number;
        part_unit?: string;
      }
    >(
      `SELECT
         l.purchase_request_id,
         l.part_id,
         l.quantity,
         p.part_id      AS part_part_id,
         p.part_name    AS part_part_name,
         p.available    AS part_available,
         p.quantity     AS part_quantity,
         p.unit         AS part_unit
       FROM Spare_Part_Purchase_List l
       LEFT JOIN Spare_Part p ON p.part_id = l.part_id
       WHERE l.purchase_request_id = ?`,
      [id],
    );

    const prObj = this.toObj({
      ...pr,
      items: items.map((it) =>
        this.toItemObj({
          purchase_request_id: it.purchase_request_id,
          part_id: it.part_id,
          quantity: it.quantity,
          part:
            it.part_part_id !== undefined
              ? {
                  part_id: it.part_part_id!,
                  part_name: it.part_part_name!,
                  available: it.part_available!,
                  quantity: it.part_quantity!,
                  unit: it.part_unit!,
                }
              : undefined,
        }),
      ),
    });

    return prObj;
  }
}
