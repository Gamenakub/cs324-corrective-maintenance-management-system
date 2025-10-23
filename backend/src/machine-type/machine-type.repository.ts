import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { execTx } from 'src/db/tx-helper';

export type MachineTypeRow = {
  machine_id: number;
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
      `SELECT machine_id, machine_type, description
       FROM machine_type
       ${whereSql}
       ORDER BY machine_type ASC`,
      params,
    );
  }

  async findById(machineTypeId: number) {
    const rows = await this.db.queryRows<any>(
      `
      SELECT 
        mt.machine_id,
        mt.machine_type,
        mt.description AS machine_type_desc,
        sp.part_id,
        sp.part_name,
        sp.unit,
        sp.quantity,
        sp.available
      FROM machine_type mt
      LEFT JOIN machine_part_list mpl ON mpl.machine_type = mt.machine_type
      LEFT JOIN spare_part sp ON sp.part_id = mpl.part_id
      WHERE mt.machine_id = ?
      ORDER BY sp.part_id;
      `,
      [machineTypeId],
    );
    return rows.length ? rows : null;
  }

  async existsById(machineTypeId: number): Promise<boolean> {
    const rows = await this.db.queryRows<{ machine_id: number }>(
      `SELECT machine_id FROM machine_type WHERE machine_id = ? LIMIT 1`,
      [machineTypeId],
    );
    return !!rows[0];
  }

  async insertMachineTypeTx(conn: any, dto: CreateMachineTypeDto) {
    return execTx(
      conn,
      `INSERT INTO machine_type (machine_type, description) VALUES (?, ?)`,
      [dto.machineType, dto.description ?? null],
    );
  }

  async updateMachineTypeTx(conn: any, machineTypeId: number, dto: UpdateMachineTypeDto) {
    const sets: string[] = [];
    const params: any[] = [];

    if (dto.machineType !== undefined) {
      sets.push('machine_type = ?');
      params.push(dto.machineType);
    }

    if (dto.description !== undefined) {
      sets.push('description = ?');
      params.push(dto.description);
    }

    if (!sets.length) return;
    return conn.execute(
      `UPDATE machine_type SET ${sets.join(', ')} WHERE machine_id = ?`,
      [...params, machineTypeId],
    );
  }

async deleteMachinePartsByIdTx(conn: any, machineTypeId: number) {
  return execTx(conn, `DELETE FROM machine_part_list WHERE machine_id = ?`, [machineTypeId]);
}

async insertMachinePartsByIdTx(conn: any, machineTypeId: number, partIds: number[]) {
  if (!partIds.length) return;
  const values = partIds.map((id) => `(${machineTypeId}, ${id})`).join(',');
  return execTx(conn, `INSERT INTO machine_part_list (machine_id, part_id) VALUES ${values}`);
}
}
