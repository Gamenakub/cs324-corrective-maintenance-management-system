import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateTechnicianDto } from './dto/create-technician.dto';
import { UpdateTechnicianDto } from './dto/update-technician.dto';
import * as bcrypt from 'bcrypt';

type Technician = {
  userId: string;                     // user_id ใน DB
  name: string;                       // name ใน DB
  role: 'MT';
  signaturePath: string | null;       // map จาก sign_path
  status: 'active' | 'inactive';
};

type UserRow = {
  user_id: string;
  password: string;
  name: string;
  role: string;
  sign_path: string | null;
  status: 'active' | 'inactive';
};

@Injectable()
export class MaintenanceTechnicianService {
  constructor(private readonly db: DbService) {}

  private toObj(u: UserRow): Technician {
    return {
      userId: u.user_id,
      name: u.name,
      role: 'MT',
      signaturePath: u.sign_path,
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
      whereParts.push('(user_id LIKE ? OR name LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }
    const whereSql = `WHERE ${whereParts.join(' AND ')}`;

    const items = await this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status
       FROM User
       ${whereSql}
       ORDER BY user_id DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );

    const [countRow] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt
       FROM User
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

  async get(userId: string): Promise<Technician> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status
       FROM User
       WHERE user_id = ? AND role = 'MT' AND status = 'active'
       LIMIT 1`,
      [userId],
    );
    const u = rows[0];
    if (!u) throw new NotFoundException('Technician not found');
    return this.toObj(u);
  }

  async create(dto: CreateTechnicianDto): Promise<Technician> {
    // dto ที่ “คล้าย/ตรงกับ DB” ที่ควรมี: userId, name, password, signaturePath?
    const hashed = await bcrypt.hash(dto.password, 10);
    try {
      await this.db.exec(
        `INSERT INTO User (user_id, password, name, role, sign_path, status)
         VALUES (?, ?, ?, 'MT', ?, 'active')`,
        [dto.userId, hashed, dto.name, dto.signaturePath ?? null],
      );
      return this.get(dto.userId);
    } catch (e: any) {
      // MariaDB duplicate key → ER_DUP_ENTRY
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('User ID already exists');
      }
      throw e;
    }
  }

  async update(userId: string, dto: UpdateTechnicianDto): Promise<Technician> {
    const exists = await this.db.queryRows<Pick<UserRow, 'user_id' | 'role'>>(
      `SELECT user_id, role FROM User WHERE user_id = ? LIMIT 1`,
      [userId],
    );
    if (!exists[0] || exists[0].role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    const sets: string[] = [];
    const params: any[] = [];

    if (dto.name !== undefined) {
      sets.push('name = ?');
      params.push(dto.name);
    }
    if (dto.signaturePath !== undefined) {
      sets.push('sign_path = ?');
      params.push(dto.signaturePath);
    }
    if (dto.password) {
      const hashed = await bcrypt.hash(dto.password, 10);
      sets.push('password = ?');
      params.push(hashed);
    }
    // บังคับคง role = 'MT' ให้สอดคล้องบริการนี้
    sets.push('role = ?');
    params.push('MT');

    if (sets.length) {
      try {
        await this.db.exec(
          `UPDATE User SET ${sets.join(', ')} WHERE user_id = ?`,
          [...params, userId],
        );
      } catch (e: any) {
        if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Duplicate key');
        }
        throw e;
      }
    }
    return this.get(userId);
  }

  async remove(userId: string): Promise<Technician> {
    const exists = await this.db.queryRows<Pick<UserRow, 'user_id' | 'role'>>(
      `SELECT user_id, role FROM User WHERE user_id = ? LIMIT 1`,
      [userId],
    );
    if (!exists[0] || exists[0].role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    await this.db.exec(
      `UPDATE User SET status = 'inactive' WHERE user_id = ?`,
      [userId],
    );
    // คืนค่าหลัง soft-delete (ยัง get ได้ถ้าเปลี่ยน get ให้ไม่กรอง active; ที่นี่คงเดิม)
    // เพื่อความสอดคล้อง จะดึงข้อมูลแบบไม่กรอง active:
    const [row] = await this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status FROM User WHERE user_id = ? LIMIT 1`,
      [userId],
    );
    if (!row) throw new NotFoundException('Technician not found');
    return this.toObj(row);
  }
}
