import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import * as bcrypt from 'bcrypt';
import { UserStatus } from './enum/user-status.enum';

export type UserRow = {
  user_id: string;
  password: string;
  name: string;
  role: string;
  status: string;
  sign_path: string | null;
};

@Injectable()
export class UserRepository {
  constructor(private readonly db: DbService) {}

  async findAllActive(): Promise<UserRow[]> {
    return this.db.queryRows<UserRow>(
      `SELECT user_id, name, role, status, sign_path
       FROM user
       WHERE status != ?
       ORDER BY user_id ASC
       `,[UserStatus.INACTIVE]
    );
  }

  async findByUserId(userId: string): Promise<UserRow | null> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT user_id, name, password, role, status, sign_path
       FROM user
       WHERE user_id = ? AND status = ?
       LIMIT 1`,
      [userId, 'active'],
    );
    return rows[0] || null;
  }

  async createUser(userId: string, name: string, password: string): Promise<void> {
    const hashed = await bcrypt.hash(password, 10);
    await this.db.exec(
      `INSERT INTO user (user_id, password, name, role, status)
       VALUES (?, ?, ?, 'MT', 'active')`,
      [userId, hashed, name],
    );
  }

  async findById(userId: string): Promise<UserRow | null> {
    const rows = await this.db.queryRows<UserRow>(
      `SELECT user_id, name, role, status, sign_path
       FROM user
       WHERE user_id = ?
       LIMIT 1`,
      [userId],
    );
    return rows[0] || null;
  }

  async updateUser(userId: string, data: Partial<UserRow>): Promise<void> {
    const sets: string[] = [];
    const params: any[] = [];

    if (data.name !== undefined) {
      sets.push('name = ?');
      params.push(data.name);
    }

    if (data.password !== undefined) {
      const hashed = await bcrypt.hash(data.password, 10);
      sets.push('password = ?');
      params.push(hashed);
    }

    if (data.role !== undefined) {
      sets.push('role = ?');
      params.push(data.role);
    }

    if (data.sign_path !== undefined) {
      sets.push('sign_path = ?');
      params.push(data.sign_path);
    }

    if (!sets.length) return;

    await this.db.exec(
      `UPDATE user
       SET ${sets.join(', ')}
       WHERE user_id = ?`,
      [...params, userId],
    );
  }

  async softDeleteUser(userId: string): Promise<void> {
    await this.db.exec(
      `UPDATE user
       SET status = 'inactive'
       WHERE user_id = ?`,
      [userId],
    );
  }
}
