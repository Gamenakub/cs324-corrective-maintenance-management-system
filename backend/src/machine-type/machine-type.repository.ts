import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { execTx } from 'src/db/tx-helper';

export type MachineTypeRow = {
  machine_type_id: number;
  machine_type: string;
  description: string | null;
};

@Injectable()
export class MachineTypeRepository {
  constructor(private readonly db: DbService) {}

  // 🔍 Find all machine types (with optional query)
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
      `SELECT machine_type_id, machine_type, description
       FROM machine_type
       ${whereSql}
       ORDER BY machine_type_id ASC`,
      params,
    );
  }

  // 🔍 Find machine type by ID (with its spare parts)
  async findById(machineTypeId: number) {
    const rows = await this.db.queryRows<any>(
      `
      SELECT 
        mt.machine_type_id,
        mt.machine_type,
        mt.description AS machine_type_desc,
        sp.part_id,
        sp.part_name,
        sp.unit,
        sp.quantity,
        sp.available
      FROM machine_type mt
      LEFT JOIN machine_part_list mpl ON mpl.machine_type_id = mt.machine_type_id
      LEFT JOIN spare_part sp ON sp.part_id = mpl.part_id
      WHERE mt.machine_type_id = ?
      ORDER BY sp.part_id;
      `,
      [machineTypeId],
    );
    return rows.length ? rows : null;
  }

  // ✅ Check existence
  async existsById(machineTypeId: number): Promise<boolean> {
    const rows = await this.db.queryRows<{ machine_type_id: number }>(
      `SELECT machine_type_id FROM machine_type WHERE machine_type_id = ? LIMIT 1`,
      [machineTypeId],
    );
    return !!rows[0];
  }

  // ✅ Insert new machine type
  async insertMachineTypeTx(conn: any, dto: CreateMachineTypeDto) {
    return execTx(
      conn,
      `INSERT INTO machine_type (machine_type, description) VALUES (?, ?)`,
      [dto.machineType, dto.description ?? null],
    );
  }

  // ✅ Update machine type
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
      `UPDATE machine_type SET ${sets.join(', ')} WHERE machine_type_id = ?`,
      [...params, machineTypeId],
    );
  }

  // ✅ Delete existing machine-part links
  async deleteMachinePartsByIdTx(conn: any, machineTypeId: number) {
    return execTx(conn, `DELETE FROM machine_part_list WHERE machine_type_id = ?`, [machineTypeId]);
  }

  // ✅ Insert machine-part links
  async insertMachinePartsByIdTx(conn: any, machineTypeId: number, partIds: number[]) {
    if (!partIds.length) return;
    const values = partIds.map((id) => `(${machineTypeId}, ${id})`).join(',');
    return execTx(conn, `INSERT INTO machine_part_list (machine_type_id, part_id) VALUES ${values}`);
  }
}
