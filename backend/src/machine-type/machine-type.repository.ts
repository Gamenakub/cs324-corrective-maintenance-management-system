import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { withTx } from 'src/db/tx';
import { execTx } from 'src/db/tx-helper';

export type MachineTypeRow = {
  machine_type: string;
  description: string | null;
};

@Injectable()
export class MachineTypeRepository {
  constructor(private readonly db: DbService) { }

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

async findByType(machineType: string) {
  const rows = await this.db.queryRows<any>(
    `
    SELECT 
      mt.machine_type,
      mt.description AS machine_type_desc,
      sp.part_id,
      sp.part_name,
      sp.unit,
      sp.quantity,
      sp.available
    FROM Machine_Type mt
    JOIN Spare_Part sp
      ON sp.part_id IN (
        SELECT mpl.part_id
        FROM Machine_Part_List mpl
        WHERE mpl.machine_type = mt.machine_type
      )
    WHERE mt.machine_type = ?
    ORDER BY sp.part_id;
    `,
    [machineType],
  );
  return rows.length ? rows : null;
}


  async exists(machineType: string): Promise<boolean> {
    const rows = await this.db.queryRows<Pick<MachineTypeRow, 'machine_type'>>(
      `SELECT machine_type FROM Machine_Type WHERE machine_type = ? LIMIT 1`,
      [machineType],
    );
    return !!rows[0];
  }

  async insertMachineTypeTx(conn: any, dto: CreateMachineTypeDto) {
    return execTx(conn,
      `INSERT INTO Machine_Type (machine_type, description) VALUES (?, ?)`,
      [dto.machineType, dto.description ?? null]
    );
  }

  async updateMachineTypeTx(conn: any, machineType: string, dto: UpdateMachineTypeDto) {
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

    return conn.execute(
      `UPDATE Machine_Type
     SET ${sets.join(', ')}
     WHERE machine_type = ?`,
      [...params, machineType],
    );
  }



  async deleteMachinePartsByTypeTx(conn: any, machineType: string) {
    return execTx(conn, `DELETE FROM Machine_Part_List WHERE machine_type = ?`, [machineType]);
  }

  async insertMachinePartsByTypeTx(conn: any, machineType: string, partIds: string[]) {
    if (!partIds.length) return;
    const values = partIds.map((id) => `('${machineType}', '${id}')`).join(',');
    return execTx(conn, `INSERT INTO Machine_Part_List (machine_type, part_id) VALUES ${values}`);
  }
}
