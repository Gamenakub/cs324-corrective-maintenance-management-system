import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

// โครงสร้างที่ตรงกับตาราง DB
export type SparePartRow = {
  part_id: string;
  part_name: string;
  unit: string;
  quantity: number;
  available: number;
};

@Injectable()
export class SparePartRepository {
  constructor(private readonly db: DbService) {}

  // หาแบบแบ่งหน้า + ค้นหาชื่อ
  async findMany(query: string | undefined, page: number, pageSize: number): Promise<SparePartRow[]> {
    const offset = (page - 1) * pageSize;
    const whereParts: string[] = [];
    const params: any[] = [];
    if (query) { whereParts.push('part_name LIKE ?'); params.push(`%${query}%`); }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    return this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       ${whereSql}
       ORDER BY part_id ASC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );
  }

  // นับจำนวนทั้งหมดสำหรับ pagination
  async count(query: string | undefined): Promise<number> {
    const whereParts: string[] = [];
    const params: any[] = [];
    if (query) { whereParts.push('part_name LIKE ?'); params.push(`%${query}%`); }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const [row] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM Spare_Part ${whereSql}`,
      params,
    );
    return row?.cnt ?? 0;
  }

  // หาอะไหล่เดี่ยว
  async findById(partId: string): Promise<SparePartRow | null> {
    const rows = await this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       WHERE part_id = ?
       LIMIT 1`,
      [partId],
    );
    return rows[0] ?? null;
  }

  // สร้างอะไหล่ใหม่
  async insert(row: { part_id: string; part_name: string; unit: string; quantity?: number; available?: number }) {
    return this.db.exec(
      `INSERT INTO Spare_Part (part_id, part_name, unit, quantity, available)
       VALUES (?, ?, ?, ?, ?)`,
      [row.part_id, row.part_name, row.unit, row.quantity ?? 0, row.available ?? row.quantity ?? 0],
    );
  }

  // อัปเดตฟิลด์ที่ส่งมาเท่านั้น
  async updateFields(partId: string, fields: Partial<SparePartRow>) {
    const sets: string[] = [];
    const params: any[] = [];
    if (fields.part_name !== undefined) { sets.push('part_name = ?'); params.push(fields.part_name); }
    if (fields.unit !== undefined)      { sets.push('unit = ?');      params.push(fields.unit); }
    if (fields.quantity !== undefined)  { sets.push('quantity = ?');  params.push(fields.quantity); }
    if (fields.available !== undefined) { sets.push('available = ?'); params.push(fields.available); }

    if (!sets.length) return;
    return this.db.exec(
      `UPDATE Spare_Part SET ${sets.join(', ')} WHERE part_id = ?`,
      [...params, partId],
    );
  }

  // ลบตาม id
  async deleteById(partId: string) {
    return this.db.exec(`DELETE FROM Spare_Part WHERE part_id = ?`, [partId]);
  }
}
