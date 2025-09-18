import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

type Machine = {
  serialNo: string;
  name: string;
  machineType: string;
  description: string | null;
  status: string;
};

type MachineRow = {
  serial_no: string;
  name: string;
  machine_type: string;
  description: string | null;
  status: string;
};

@Injectable()
export class MachineService {
  constructor(private readonly db: DbService) {}

  private toObj(m: MachineRow): Machine {
    return {
      serialNo: m.serial_no,
      name: m.name,
      machineType: m.machine_type,
      description: m.description,
      status: m.status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const offset = (page - 1) * pageSize;

    const whereParts: string[] = ['status = ?'];
    const params: any[] = ['active'];

    if (query) {
      whereParts.push('(serial_no LIKE ? OR name LIKE ? OR machine_type LIKE ?)');
      const kw = `%${query}%`;
      params.push(kw, kw, kw);
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

    const items = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, name, machine_type, description, status
       FROM machine
       ${whereSql}
       ORDER BY serial_no DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );

    const [countRow] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt
       FROM machine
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

  async get(serialNo: string): Promise<Machine> {
    const rows = await this.db.queryRows<MachineRow>(
      `SELECT serial_no, name, machine_type, description, status
       FROM machine
       WHERE serial_no = ? AND status = 'active'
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
        `INSERT INTO machine (serial_no, name, machine_type, description, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [dto.serialNo, dto.name, dto.machineType, dto.description ?? null],
      );

      // ดึงกลับมา
      return this.get(dto.serialNo);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Machine with this serialNo already exists');
      }
      throw e;
    }
  }

  async update(serialNo: string, dto: UpdateMachineDto): Promise<Machine> {
    const exists = await this.db.queryRows<Pick<MachineRow, 'serial_no' | 'status'>>(
      `SELECT serial_no, status FROM machine WHERE serial_no = ? LIMIT 1`,
      [serialNo],
    );
    if (!exists[0]) throw new NotFoundException('Machine not found');

    const sets: string[] = [];
    const params: any[] = [];

    if (dto.name !== undefined) {
      sets.push('name = ?');
      params.push(dto.name);
    }
    if (dto.machineType !== undefined) {
      sets.push('machine_type = ?');
      params.push(dto.machineType);
    }
    if (dto.description !== undefined) {
      sets.push('description = ?');
      params.push(dto.description);
    }
    if (dto.status !== undefined) {
      sets.push('status = ?');
      params.push(dto.status);
    }

    if (sets.length) {
      try {
        await this.db.exec(
          `UPDATE machine SET ${sets.join(', ')} WHERE serial_no = ?`,
          [...params, serialNo],
        );
      } catch (e: any) {
        if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Duplicate machine data');
        }
        throw e;
      }
    }

    return this.get(serialNo);
  }

  async remove(serialNo: string): Promise<Machine> {
    const exists = await this.db.queryRows<Pick<MachineRow, 'serial_no'>>(
      `SELECT serial_no FROM machine WHERE serial_no = ? LIMIT 1`,
      [serialNo],
    );
    if (!exists[0]) throw new NotFoundException('Machine not found');

    await this.db.exec(
      `UPDATE machine SET status = 'inactive' WHERE serial_no = ?`,
      [serialNo],
    );

    return this.get(serialNo);
  }
}
