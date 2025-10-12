import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';

export type MachineTypeRow = {
  machine_type: string;
  description: string | null;
};

@Injectable()
export class MachineTypeRepository {
  constructor(private readonly db: DbService) {}

  async findMany(q?: string): Promise<MachineTypeRow[]> {
    const whereParts: string[] = [];
    const params: any[] = [];
    if (q) {
      whereParts.push('(machine_type LIKE ? OR description LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    return this.db.queryRows<MachineTypeRow>(
      `SELECT machine_type, description
       FROM Machine_Type
       ${whereSql}
       ORDER BY machine_type ASC`,
      params,
    );
  }

  async findByType(machineType: string): Promise<MachineTypeRow | null> {
    const rows = await this.db.queryRows<MachineTypeRow>(
      `SELECT machine_type, description
       FROM Machine_Type
       WHERE machine_type = ?
       LIMIT 1`,
      [machineType],
    );
    return rows[0] ?? null;
  }

  async exists(machineType: string): Promise<boolean> {
    const rows = await this.db.queryRows<Pick<MachineTypeRow, 'machine_type'>>(
      `SELECT machine_type FROM Machine_Type WHERE machine_type = ? LIMIT 1`,
      [machineType],
    );
    return !!rows[0];
  }

  async insert(dto: CreateMachineTypeDto) {
    return this.db.exec(
      `INSERT INTO Machine_Type (machine_type, description)
       VALUES (?, ?)`,
      [dto.machineType, dto.description ?? null],
    );
  }

  async updateFields(machineType: string, dto: UpdateMachineTypeDto) {
    const sets: string[] = [];
    const params: any[] = [];
    if (dto.description !== undefined) {
      sets.push('description = ?');
      params.push(dto.description);
    }
    if (dto.machineType !== undefined) {
      sets.push('machine_type = ?');
      params.push(dto.machineType);
    }
    if (!sets.length) return;
    return this.db.exec(
      `UPDATE Machine_Type SET ${sets.join(', ')} WHERE machine_type = ?`,
      [...params, machineType],
    );
  }

  async deleteByType(machineType: string) {
    return this.db.exec(
      `DELETE FROM Machine_Type WHERE machine_type = ?`,
      [machineType],
    );
  }
}
