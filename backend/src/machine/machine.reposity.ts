import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

type MachineRow = {
  serial_no: string;
  machine_name: string;
  machine_type: string;
  description: string | null;
  machine_status: string;
  repair_status: string;
};

@Injectable()
export class MachineRepository {
  constructor(private readonly db: DbService) {}

  async findMany(query: string | undefined, page: number, pageSize: number): Promise<MachineRow[]> {
    const offset = (page - 1) * pageSize;
    const whereParts: string[] = ['machine_status = ?'];
    const params: any[] = ['active'];
    if (query) {
      whereParts.push('(serial_no LIKE ? OR machine_name LIKE ? OR machine_type LIKE ?)');
      const kw = `%${query}%`;
      params.push(kw, kw, kw);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    return this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       ${whereSql}
       ORDER BY serial_no DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );
  }

  async count(query: string | undefined): Promise<number> {
    const whereParts: string[] = ['machine_status = ?'];
    const params: any[] = ['active'];
    if (query) {
      whereParts.push('(serial_no LIKE ? OR machine_name LIKE ? OR machine_type LIKE ?)');
      const kw = `%${query}%`;
      params.push(kw, kw, kw);
    }
    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
    const [row] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM Machine ${whereSql}`,
      params,
    );
    return row?.cnt ?? 0;
  }

  async findAnyBySerial(serialNo: string): Promise<MachineRow | null> {
    const rows = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       WHERE serial_no = ?
       LIMIT 1`,
      [serialNo],
    );
    return rows[0] ?? null;
  }

  async findActiveBySerial(serialNo: string): Promise<MachineRow | null> {
    const rows = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       WHERE serial_no = ? AND machine_status = 'active'
       LIMIT 1`,
      [serialNo],
    );
    return rows[0] ?? null;
  }

  async existsBySerial(serialNo: string): Promise<boolean> {
    const rows = await this.db.queryRows<{ serial_no: string }>(
      `SELECT serial_no FROM Machine WHERE serial_no = ? LIMIT 1`,
      [serialNo],
    );
    return !!rows[0];
  }

  async insert(dto: CreateMachineDto) {
    return this.db.exec(
      `INSERT INTO Machine (serial_no, machine_name, machine_type, description, machine_status, repair_status)
       VALUES (?, ?, ?, ?, COALESCE(?, 'active'), COALESCE(?, 'available for repair'))`,
      [
        dto.serialNo,
        dto.machineName,
        dto.machineType,
        dto.description ?? null,
        (dto as any).machineStatus ?? null,
        (dto as any).repairStatus ?? null,
      ],
    );
  }

  async updateFields(serialNo: string, fields: Partial<UpdateMachineDto & { machineStatus?: string; repairStatus?: string; machineName?: string }>) {
    const sets: string[] = [];
    const params: any[] = [];
    if ((fields as any).machineName !== undefined) {
      sets.push('machine_name = ?');
      params.push((fields as any).machineName);
    }
    if (fields.machineType !== undefined) {
      sets.push('machine_type = ?');
      params.push(fields.machineType);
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
      `UPDATE Machine SET ${sets.join(', ')} WHERE serial_no = ?`,
      [...params, serialNo],
    );
  }

  async softDelete(serialNo: string) {
    return this.db.exec(
      `UPDATE Machine SET machine_status = 'inactive' WHERE serial_no = ?`,
      [serialNo],
    );
  }
}

export type { MachineRow };
