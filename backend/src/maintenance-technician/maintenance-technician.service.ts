import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateTechnicianDto } from './dto/create-technician.dto';
import { UpdateTechnicianDto } from './dto/update-technician.dto';
import * as bcrypt from 'bcrypt';

type Technician = {
  userId: number;
  email: string;
  username: string;
  role: 'MT';
  signaturePath: string | null;
  status: 'active' | 'inactive';
};

type UserRow = {
  id: number;
  email: string;
  username: string;
  role: string;
  signature_path: string | null;
  status: 'active' | 'inactive';
};

@Injectable()
export class MaintenanceTechnicianService {
  constructor(private readonly db: DbService) {}

  private toObj(u: UserRow): Technician {
    return {
      userId: u.id,
      email: u.email,
      username: u.username,
      role: 'MT',
      signaturePath: u.signature_path,
      status: u.status,
    };
  }

  async list(q?: string, page = 1, pageSize = 20): Promise<{
    page: number; pageSize: number; total: number; items: Technician[];
  }> {
    const offset = (page - 1) * pageSize;

    const whereParts: string[] = ['role = ?', 'status = ?'];
    const params: any[] = ['MT', 'active'];

    if (q) {
      whereParts.push('(email LIKE ? OR username LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }
    const whereSql = `WHERE ${whereParts.join(' AND ')}`;

    const items = await this.db.queryRows<UserRow>(
      `SELECT id, email, username, role, signature_path, status
       FROM users
       ${whereSql}
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );

    const [countRow] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt
       FROM users
       ${whereSql}`,
      params,
    );

    return {
      page,
      pageSize,
      total: countRow?.cnt ?? 0,
      items: items.map(this.toObj),
    };
  }

  async get(userId: number): Promise<Technician> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT id, email, username, role, signature_path, status
       FROM users
       WHERE id = ? AND role = 'MT' AND status = 'active'
       LIMIT 1`,
      [userId],
    );
    const u = rows[0];
    if (!u) throw new NotFoundException('Technician not found');
    return this.toObj(u);
  }

  async create(dto: CreateTechnicianDto): Promise<Technician> {
    const hashed = await bcrypt.hash(dto.password, 10);
    try {
      const res = await this.db.exec(
        `INSERT INTO users (email, username, password, role, status, signature_path)
         VALUES (?, ?, ?, 'MT', 'active', ?)`,
        [dto.email, dto.username, hashed, dto.signaturePath ?? null],
      );
      return this.get(res.insertId);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Email or username already exists');
      }
      throw e;
    }
  }

  async update(userId: number, dto: UpdateTechnicianDto): Promise<Technician> {
    const exists = await this.db.queryRows<Pick<UserRow, 'id' | 'role'>>(
      `SELECT id, role FROM users WHERE id = ? LIMIT 1`,
      [userId],
    );
    if (!exists[0] || exists[0].role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    const sets: string[] = [];
    const params: any[] = [];

    if (dto.email !== undefined)         { sets.push('email = ?');          params.push(dto.email); }
    if (dto.username !== undefined)      { sets.push('username = ?');       params.push(dto.username); }
    if (dto.signaturePath !== undefined) { sets.push('signature_path = ?'); params.push(dto.signaturePath); }
    if (dto.password) {
      const hashed = await bcrypt.hash(dto.password, 10);
      sets.push('password = ?'); params.push(hashed);
    }
    sets.push('role = ?'); params.push('MT');

    if (sets.length) {
      try {
        await this.db.exec(
          `UPDATE users SET ${sets.join(', ')} WHERE id = ?`,
          [...params, userId],
        );
      } catch (e: any) {
        if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Email or username already exists');
        }
        throw e;
      }
    }
    return this.get(userId);
  }

  async remove(userId: number): Promise<Technician> {
    const exists = await this.db.queryRows<Pick<UserRow, 'id' | 'role'>>(
      `SELECT id, role FROM users WHERE id = ? LIMIT 1`,
      [userId],
    );
    if (!exists[0] || exists[0].role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    await this.db.exec(
      `UPDATE users SET status = 'inactive' WHERE id = ?`,
      [userId],
    );
    return this.get(userId);
  }
}
