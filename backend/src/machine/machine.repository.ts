import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

type MachineRow = {
  machine_id: number;
  serial_no: string;
  machine_name: string;
  machine_type_id: number;
  machine_type: string;
  description: string | null;
  machine_status: string;
  repair_status: string;
};


@Injectable()
export class MachineRepository {
  constructor(private readonly db: DbService) {}

  async findMany(
  query: string | undefined,
  page: number,
  pageSize: number,
): Promise<MachineRow[]> {
  const offset = (page - 1) * pageSize;
  const whereParts: string[] = ['m.machine_status = ?'];
  const params: any[] = ['active'];

  if (query) {
    whereParts.push(`
      (m.serial_no LIKE ?
       OR m.machine_name LIKE ?
       OR CAST(m.machine_type_id AS CHAR) LIKE ?
       OR mt.machine_type LIKE ?)
    `);
    const kw = `%${query}%`;
    params.push(kw, kw, kw, kw);
  }

  const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

  return this.db.queryRows<MachineRow>(
    `
    SELECT
      m.machine_id,
      m.serial_no,
      m.machine_name,
      m.machine_type_id,
      m.machine_type_id,
      mt.machine_type,
      m.description,
      m.machine_status,
      m.repair_status
    FROM machine m
    LEFT JOIN machine_type mt ON m.machine_type_id = mt.machine_type_id
    ${whereSql}
    ORDER BY m.machine_id ASC
    LIMIT ? OFFSET ?
    `,
    [...params, pageSize, offset],
  );
}

  async count(query: string | undefined): Promise<number> {
    const whereParts: string[] = ['machine_status = ?'];
    const params: any[] = ['active'];
    if (query) {
      whereParts.push('(serial_no LIKE ? OR machine_name LIKE ? OR machine_type_id LIKE ?)');
      const kw = `%${query}%`;
      params.push(kw, kw, kw);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const [row] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM machine ${whereSql}`,
      params,
    );
    return row?.cnt ?? 0;
  }

async findById(machineId: number): Promise<MachineRow | null> {
  const rows = await this.db.queryRows<MachineRow>(
    `
    SELECT
      m.machine_id,
      m.serial_no,
      m.machine_name,
      m.machine_type_id,
      mt.machine_type,
      m.description,
      m.machine_status,
      m.repair_status
    FROM machine m
    LEFT JOIN machine_type mt ON m.machine_type_id = mt.machine_type_id
    WHERE m.machine_id = ?
    LIMIT 1
    `,
    [machineId],
  );
  return rows[0] ?? null;
}


  async findActiveById(machineId: number): Promise<MachineRow | null> {
  const rows = await this.db.queryRows<MachineRow>(
    `
    SELECT
      m.machine_id,
      m.serial_no,
      m.machine_name,
      mt.machine_type,
      m.description,
      m.machine_status,
      m.repair_status
    FROM machine m
    LEFT JOIN machine_type mt ON m.machine_type_id = mt.machine_type_id
    WHERE m.machine_id = ? AND m.machine_status = 'active'
    LIMIT 1
    `,
    [machineId],
  );
  return rows[0] ?? null;
}


  async existsById(machineId: number): Promise<boolean> {
    const rows = await this.db.queryRows<{ serial_no: string }>(
      `SELECT machine_id FROM machine WHERE machine_id = ? LIMIT 1`,
      [machineId],
    );
    return !!rows[0];
  }

  async insert(dto: CreateMachineDto) {
    return this.db.exec(
      `INSERT INTO machine (serial_no, machine_name, machine_type_id, description, machine_status, repair_status)
       VALUES (?, ?, ?, ?, COALESCE(?, 'active'), COALESCE(?, 'available'))`,
      [
        dto.serialNo,
        dto.machineName,
        dto.machineTypeId,
        dto.description ?? null,
        (dto as any).machineStatus ?? null,
        (dto as any).repairStatus ?? null,
      ],
    );
  }

  async updateFields(machineId: number, fields: Partial<UpdateMachineDto & { machineStatus?: string; repairStatus?: string; machineName?: string }>) {
    const sets: string[] = [];
    const params: any[] = [];
    if ((fields as any).machineName !== undefined) {
      sets.push('machine_name = ?');
      params.push((fields as any).machineName);
    }
    if (fields.machineTypeId !== undefined) {
      sets.push('machine_type_id = ?');
      params.push(fields.machineTypeId);
    }
    if (fields.description !== undefined) {
      sets.push('description = ?');
      params.push(fields.description);
    }
    if ((fields as any).machineStatus !== undefined) {
      sets.push('machine_status = ?');
      params.push((fields as any).machineStatus);
    }
    if ((fields as any).repairStatus !== undefined) {
      sets.push('repair_status = ?');
      params.push((fields as any).repairStatus);
    }
    if (!sets.length) return;
    return this.db.exec(
      `UPDATE machine SET ${sets.join(', ')} WHERE machine_id = ?`,
      [...params, machineId],
    );
  }

  async softDelete(machineId: number) {
    return this.db.exec(
      `UPDATE machine SET machine_status = 'inactive' WHERE machine_id = ?`,
      [machineId],
    );
  }
}

export type { MachineRow };
