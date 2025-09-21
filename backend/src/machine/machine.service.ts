import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

type Machine = {
  serialNo: string;
  machineName: string;
  machineType: string;
  description: string | null;
  machineStatus: string;
  repairStatus: string;
};

type MachineRow = {
  serial_no: string;
  machine_name: string;
  machine_type: string;
  description: string | null;
  machine_status: string;
  repair_status: string;
};

@Injectable()
export class MachineService {
  constructor(private readonly db: DbService) {}

  private toObj(m: MachineRow): Machine {
    return {
      serialNo: m.serial_no,
      machineName: m.machine_name,
      machineType: m.machine_type,
      description: m.description,
      machineStatus: m.machine_status,
      repairStatus: m.repair_status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    const whereParts: string[] = ['machine_status = ?'];
    const params: any[] = ['active'];

    if (query) {
      whereParts.push('(serial_no LIKE ? OR machine_name LIKE ? OR machine_type LIKE ?)');
      const kw = `%${query}%`;
      params.push(kw, kw, kw);
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

    const items = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       ${whereSql}
       ORDER BY serial_no DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );

    const [countRow] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt
       FROM Machine
       ${whereSql}`,
      params,
    );

    return {
      page,
      pageSize,
      total: countRow?.cnt ?? 0,
      items: items.map((r) => this.toObj(r)),
    };
  }

  private async getAny(serialNo: string): Promise<Machine> {
    const rows = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       WHERE serial_no = ?
       LIMIT 1`,
      [serialNo],
    );
    const m = rows[0];
    if (!m) throw new NotFoundException('Machine not found');
    return this.toObj(m);
  }

  async get(serialNo: string): Promise<Machine> {
    const rows = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, machine_name, machine_type, description, machine_status, repair_status
       FROM Machine
       WHERE serial_no = ? AND machine_status = 'active'
       LIMIT 1`,
      [serialNo],
    );
    const m = rows[0];
    if (!m) throw new NotFoundException('Machine not found');
    return this.toObj(m);
  }

  async create(dto: CreateMachineDto): Promise<Machine> {
    try {
      await this.db.exec(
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

      return this.get(dto.serialNo);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Machine with this serialNo already exists');
      }
      throw e;
    }
  }

  async update(serialNo: string, dto: UpdateMachineDto): Promise<Machine> {
    const exists = await this.db.queryRows<Pick<MachineRow, 'serial_no' | 'machine_status'>>(
      `SELECT serial_no, machine_status FROM Machine WHERE serial_no = ? LIMIT 1`,
      [serialNo],
    );
    if (!exists[0]) throw new NotFoundException('Machine not found');

    const sets: string[] = [];
    const params: any[] = [];

    if ((dto as any).machineName !== undefined) {
      sets.push('machine_name = ?');
      params.push((dto as any).machineName);
    }
    if (dto.machineType !== undefined) {
      sets.push('machine_type = ?');
      params.push(dto.machineType);
    }
    if (dto.description !== undefined) {
      sets.push('description = ?');
      params.push(dto.description);
    }
    if ((dto as any).machineStatus !== undefined) {
      sets.push('machine_status = ?');
      params.push((dto as any).machineStatus);
    }
    if ((dto as any).repairStatus !== undefined) {
      sets.push('repair_status = ?');
      params.push((dto as any).repairStatus);
    }

    if (sets.length) {
      try {
        await this.db.exec(
          `UPDATE Machine SET ${sets.join(', ')} WHERE serial_no = ?`,
          [...params, serialNo],
        );
      } catch (e: any) {
        if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Duplicate machine data');
        }
        throw e;
      }
    }

    return this.getAny(serialNo);
  }

  async remove(serialNo: string): Promise<Machine> {
    const exists = await this.db.queryRows<Pick<MachineRow, 'serial_no'>>(
      `SELECT serial_no FROM Machine WHERE serial_no = ? LIMIT 1`,
      [serialNo],
    );
    if (!exists[0]) throw new NotFoundException('Machine not found');

    await this.db.exec(
      `UPDATE Machine SET machine_status = 'inactive' WHERE serial_no = ?`,
      [serialNo],
    );

    return this.getAny(serialNo);
  }
}
