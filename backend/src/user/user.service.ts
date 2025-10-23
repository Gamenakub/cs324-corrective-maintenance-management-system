import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { UserRepository, UserRow } from './user.repository';

@Injectable()
export class UserService {
  constructor(private readonly repo: UserRepository) {}

  async findAll() {
    return this.repo.findAll();
  }

  async findByUserId(userId: string) {
    const user = await this.repo.findByUserId(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createUser(data: { userId: string; name: string; password: string }) {
    try {
      await this.repo.createUser(data.userId, data.name, data.password);
      return await this.repo.findOne(data.userId);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('user_id already exists');
      }
      throw e;
    }
  }

  async updateUser(userId: string, data: Partial<UserRow>) {
    const user = await this.repo.findOne(userId);
    if (!user) throw new NotFoundException('User not found');
    await this.repo.updateUser(userId, data);
    return this.repo.findOne(userId);
  }

  async deleteUser(userId: string) {
    const user = await this.repo.findOne(userId);
    if (!user) throw new NotFoundException('User not found');
    await this.repo.softDeleteUser(userId);
    return { message: 'User deactivated successfully' };
  }
}
