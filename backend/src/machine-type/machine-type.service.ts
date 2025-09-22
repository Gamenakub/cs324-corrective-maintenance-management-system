import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';

type MachineType = {
  machineType: string;
  description: string | null;
};

type MachineTypeRow = {
  machine_type: string;
  description: string | null;
};

@Injectable()
export class MachineTypeService {
  constructor(private readonly db: DbService) {}

  private toObj(mt: MachineTypeRow): MachineType {
    return {
      machineType: mt.machine_type,
      description: mt.description,
    };
  }

  async list(q?: string) {
    const whereParts: string[] = [];
    const params: any[] = [];

    if (q) {
      whereParts.push('(machine_type LIKE ? OR description LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

    const rows = await this.db.queryRows<MachineTypeRow>(
      `SELECT machine_type, description
       FROM Machine_Type
       ${whereSql}
       ORDER BY machine_type ASC`,
      params,
    );

    return { items: rows.map((r) => this.toObj(r)) };
  }

  async get(machineType: string): Promise<MachineType> {
    const rows = await this.db.queryRows<MachineTypeRow>(
      `SELECT machine_type, description
       FROM Machine_Type
       WHERE machine_type = ?
       LIMIT 1`,
      [machineType],
    );
    const mt = rows[0];
    if (!mt) throw new NotFoundException('Machine type not found');
    return this.toObj(mt);
  }

  async create(dto: CreateMachineTypeDto): Promise<MachineType> {
    try {
      await this.db.exec(
        `INSERT INTO Machine_Type (machine_type, description)
         VALUES (?, ?)`,
        [dto.machineType, dto.description ?? null],
      );
      return this.get(dto.machineType);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
  }

  async update(machineType: string, dto: UpdateMachineTypeDto): Promise<MachineType> {
    const exists = await this.db.queryRows<Pick<MachineTypeRow, 'machine_type'>>(
      `SELECT machine_type FROM Machine_Type WHERE machine_type = ? LIMIT 1`,
      [machineType],
    );
    if (!exists[0]) throw new NotFoundException('Machine type not found');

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

    if (sets.length) {
      try {
        await this.db.exec(
          `UPDATE Machine_Type SET ${sets.join(', ')} WHERE machine_type = ?`,
          [...params, machineType],
        );
      } catch (e: any) {
        if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Machine type already exists');
        }
        throw e;
      }
    }

    return this.get(dto.machineType ?? machineType);
  }

  async remove(machineType: string): Promise<MachineType> {
    const exists = await this.db.queryRows<Pick<MachineTypeRow, 'machine_type'>>(
      `SELECT machine_type FROM Machine_Type WHERE machine_type = ? LIMIT 1`,
      [machineType],
    );
    if (!exists[0]) throw new NotFoundException('Machine type not found');

    await this.db.exec(
      `DELETE FROM Machine_Type WHERE machine_type = ?`,
      [machineType],
    );

    return { machineType, description: null };
  }
}
