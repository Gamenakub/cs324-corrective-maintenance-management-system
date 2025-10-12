import { Injectable, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { DbService } from '../db/db.service';

type UserRow = {
  user_id: string;
  password: string;
  name: string;
  role: string;
  status: string;
  sign_path: string | null;
};

@Injectable()
export class UserService {
  constructor(private readonly db: DbService) {}

  async findAll() {
    return this.db.queryRows<UserRow>(
      'SELECT user_id, name, role, status, sign_path FROM `User` ORDER BY user_id ASC',
    );
  }

  async findByUserId(userId: string) {
    const rows = await this.db.queryRows<UserRow>(
      'SELECT user_id, name, password, role, status, sign_path FROM `User` WHERE user_id = ? AND status = ? LIMIT 1',
      [userId,"active"],
    );
    return rows[0] || null;
  }

  async createUser(data: { userId: string; name: string; password: string }) {
    const hashed = await bcrypt.hash(data.password, 10);
    try {
      await this.db.exec(
        'INSERT INTO `User` (user_id, password, name, role, status) VALUES (?, ?, ?, \'MT\', \'active\')',
        [data.userId, hashed, data.name],
      );
      const [user] = await this.db.queryRows<UserRow>(
        'SELECT user_id, name, role, status, sign_path FROM `User` WHERE user_id = ?',
        [data.userId],
      );
      return user;
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('user_id already exists');
      }
      throw e;
    }
  }
}
