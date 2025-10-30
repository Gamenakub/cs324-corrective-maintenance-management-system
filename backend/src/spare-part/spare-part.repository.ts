import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

export type SparePartRow = {
  part_id: number;
  part_name: string;
  unit: string;
  quantity: number;
  available: number;
};

@Injectable()
export class SparePartRepository {
  constructor(private readonly db: DbService) {}

async findMany(machineTypeId?: number): Promise<SparePartRow[]> {
  if (machineTypeId) {
    return this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM spare_part
       WHERE part_id IN (
         SELECT part_id FROM machine_part_list WHERE machine_type_id = ?
       )
       ORDER BY part_id ASC`,
      [machineTypeId],
    );
  }

  return this.db.queryRows<SparePartRow>(
    `SELECT part_id, part_name, unit, quantity, available
     FROM spare_part
     ORDER BY part_id ASC`,
  );
}

  async count(query: string | undefined): Promise<number> {
    const whereParts: string[] = [];
    const params: any[] = [];
    if (query) {
      whereParts.push('part_name LIKE ?');
      params.push(`%${query}%`);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const [row] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM spare_part ${whereSql}`,
      params,
    );
    return row?.cnt ?? 0;
  }

  async findById(partId: number): Promise<SparePartRow | null> {
    const rows = await this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM spare_part
       WHERE part_id = ?
       LIMIT 1`,
      [partId],
    );
    return rows[0] ?? null;
  }

  async insert(row: { part_name: string; unit: string; quantity?: number; available?: number }) {
    return this.db.exec(
      `INSERT INTO spare_part (part_name, unit, quantity, available)
       VALUES (?, ?, ?, ?)`,
      [row.part_name, row.unit, row.quantity ?? 0, row.available ?? row.quantity ?? 0],
    );
  }

  async updateFields(partId: number, fields: Partial<SparePartRow>) {
    const sets: string[] = [];
    const params: any[] = [];
    if (fields.part_name !== undefined) { sets.push('part_name = ?'); params.push(fields.part_name); }
    if (fields.unit !== undefined)      { sets.push('unit = ?');      params.push(fields.unit); }
    if (fields.quantity !== undefined)  { sets.push('quantity = ?');  params.push(fields.quantity); }
    if (fields.available !== undefined) { sets.push('available = ?'); params.push(fields.available); }

    if (!sets.length) return;
    return this.db.exec(
      `UPDATE spare_part SET ${sets.join(', ')} WHERE part_id = ?`,
      [...params, partId],
    );
  }

  async deleteById(partId: number) {
    return this.db.exec(`DELETE FROM spare_part WHERE part_id = ?`, [partId]);
  }

  async findSparePartsByMachineType(machineTypeId: number): Promise<SparePartRow[]> {
    return this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM spare_part
       WHERE part_id IN (
         SELECT part_id FROM machine_part_list WHERE machine_type_id = ?
       )
       ORDER BY part_id ASC`,
      [machineTypeId],
    );
  }
}

