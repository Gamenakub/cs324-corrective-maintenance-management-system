import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

// โครงสร้างข้อมูลที่ตรงกับตาราง User
export type UserRow = {
  user_id: string;
  password: string;
  name: string;
  role: string;
  sign_path: string | null;
  status: 'active' | 'inactive';
};

// Repository = ชั้นที่คุยกับ DB โดยตรง
@Injectable()
export class MaintenanceTechnicianRepository {
  constructor(private readonly db: DbService) {}

  // ดึงข้อมูลทั้งหมด (พร้อมค้นหา/แบ่งหน้า)
  async findMany(q: string | undefined, page: number, pageSize: number): Promise<UserRow[]> {
    const offset = (page - 1) * pageSize;
    const whereParts: string[] = ['role = ?', 'status = ?'];
    const params: any[] = ['MT', 'active'];
    if (q) {
      whereParts.push('(user_id LIKE ? OR name LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }
    const whereSql = `WHERE ${whereParts.join(' AND ')}`;
    return this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status
       FROM User
       ${whereSql}
       ORDER BY user_id DESC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    );
  }

  // นับจำนวนแถว (เพื่อทำ pagination)
  async count(q: string | undefined): Promise<number> {
    const whereParts: string[] = ['role = ?', 'status = ?'];
    const params: any[] = ['MT', 'active'];
    if (q) {
      whereParts.push('(user_id LIKE ? OR name LIKE ?)');
      const kw = `%${q}%`;
      params.push(kw, kw);
    }
    const whereSql = `WHERE ${whereParts.join(' AND ')}`;
    const [row] = await this.db.queryRows<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM User ${whereSql}`,
      params,
    );
    return row?.cnt ?? 0;
  }

  // หา technician ที่ active
  async findActiveById(userId: string): Promise<UserRow | null> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status
       FROM User
       WHERE user_id = ? AND role = 'MT' AND status = 'active'
       LIMIT 1`,
      [userId],
    );
    return rows[0] ?? null;
  }

  // หา technician ไม่ว่าจะ active/inactive
  async findAnyById(userId: string): Promise<UserRow | null> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT user_id, password, name, role, sign_path, status
       FROM User
       WHERE user_id = ?
       LIMIT 1`,
      [userId],
    );
    return rows[0] ?? null;
  }

  // เช็คว่ามี userId นี้ และ role = MT ไหม
  async existsMT(userId: string): Promise<boolean> {
    const rows = await this.db.queryRows<Pick<UserRow, 'user_id' | 'role'>>(
      `SELECT user_id, role FROM User WHERE user_id = ? LIMIT 1`,
      [userId],
    );
    return !!rows[0] && rows[0].role === 'MT';
  }

  // เพิ่ม technician ใหม่
  async insertMT(userId: string, hashed: string, name: string, signaturePath: string | null) {
    return this.db.exec(
      `INSERT INTO User (user_id, password, name, role, sign_path, status)
       VALUES (?, ?, ?, 'MT', ?, 'active')`,
      [userId, hashed, name, signaturePath],
    );
  }

  // อัปเดตข้อมูลบางฟิลด์
  async updateFieldsMT(userId: string, fields: { name?: string; signaturePath?: string | null; password?: string; forceRoleMT?: boolean }) {
    const sets: string[] = [];
    const params: any[] = [];
    if (fields.name !== undefined) {
      sets.push('name = ?');
      params.push(fields.name);
    }
    if (fields.signaturePath !== undefined) {
      sets.push('sign_path = ?');
      params.push(fields.signaturePath);
    }
    if (fields.password !== undefined) {
      sets.push('password = ?');
      params.push(fields.password);
    }
    if (fields.forceRoleMT) {
      sets.push('role = ?');
      params.push('MT');
    }
    if (!sets.length) return;
    return this.db.exec(
      `UPDATE User SET ${sets.join(', ')} WHERE user_id = ?`,
      [...params, userId],
    );
  }

  // soft delete = เปลี่ยน status เป็น inactive
  async softDelete(userId: string) {
    return this.db.exec(
      `UPDATE User SET status = 'inactive' WHERE user_id = ?`,
      [userId],
    );
  }
}
