import { Injectable, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';

@Injectable()
export class UploadService {
  constructor(private readonly db: DbService) {}

  async saveSignaturePath(userId: number, filename: string) {
    const res = await this.db.exec(
      `UPDATE users SET signature_path = ? WHERE id = ?`,
      [filename, userId],
    );
    if (res.affectedRows === 0) throw new NotFoundException('User not found');
    return `/uploads/${filename}`;
  }
}
