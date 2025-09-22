import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';

type SparePart = {
  partId: string;
  partName: string;
  unit: string;
  quantity: number;
  available: 0 | 1;
};

type SparePartRow = {
  part_id: string;
  part_name: string;
  unit: string;
  quantity: number;
  available: 0 | 1;
};

@Injectable()
export class SparePartService {
  constructor(private readonly db: DbService) {}

  private toObj(p: SparePartRow): SparePart {
    return {
      partId: p.part_id,
      partName: p.part_name,
      unit: p.unit,
      quantity: p.quantity,
      available: p.available,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    const whereParts: string[] = [];
    const params: any[] = [];

    if (query) {
      whereParts.push('part_name LIKE ?');
      params.push(`%${query}%`);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

    const items = await this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       ${whereSql}
       ORDER BY part_id ASC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );

    const [countRow] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM Spare_Part ${whereSql}`,
      params,
    );

    return {
      page,
      pageSize,
      total: countRow?.cnt ?? 0,
      items: items.map((r) => this.toObj(r)),
    };
  }

  async get(partId: string): Promise<SparePart> {
    const rows = await this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       WHERE part_id = ?
       LIMIT 1`,
      [partId],
    );
    const part = rows[0];
    if (!part) throw new NotFoundException('Spare part not found');
    return this.toObj(part);
  }

  async create(dto: CreateSparePartDto): Promise<SparePart> {
    try {
      await this.db.exec(
        `INSERT INTO Spare_Part (part_id, part_name, unit, quantity, available)
         VALUES (?, ?, ?, ?, ?)`,
        [dto.partId, dto.partName, dto.unit, dto.quantity ?? 0, dto.available ?? 1],
      );
      return this.get(dto.partId);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Spare part already exists');
      }
      throw e;
    }
  }

  async update(partId: string, dto: UpdateSparePartDto): Promise<SparePart> {
    const exists = await this.db.queryRows<Pick<SparePartRow, 'part_id'>>(
      `SELECT part_id FROM Spare_Part WHERE part_id = ? LIMIT 1`,
      [partId],
    );
    if (!exists[0]) throw new NotFoundException('Spare part not found');

    const sets: string[] = [];
    const params: any[] = [];

    if (dto.partName !== undefined) { sets.push('part_name = ?'); params.push(dto.partName); }
    if (dto.unit !== undefined)     { sets.push('unit = ?');      params.push(dto.unit); }
    if (dto.quantity !== undefined) { sets.push('quantity = ?');  params.push(dto.quantity); }
    if (dto.available !== undefined){ sets.push('available = ?'); params.push(dto.available); }

    if (sets.length) {
      await this.db.exec(
        `UPDATE Spare_Part SET ${sets.join(', ')} WHERE part_id = ?`,
        [...params, partId],
      );
    }
    return this.get(partId);
  }

  async remove(partId: string): Promise<SparePart> {
    const rows = await this.db.queryRows<SparePartRow>(
      `SELECT part_id, part_name, unit, quantity, available
       FROM Spare_Part
       WHERE part_id = ? LIMIT 1`,
      [partId],
    );
    const prev = rows[0];
    if (!prev) throw new NotFoundException('Spare part not found');

    await this.db.exec(`DELETE FROM Spare_Part WHERE part_id = ?`, [partId]);

    return this.toObj(prev);
  }
}
