import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTechnicianDto } from './dto/create-technician.dto';
import { UpdateTechnicianDto } from './dto/update-technician.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class MaintenanceTechnicianService {
  constructor(private prisma: PrismaService) {}

  private removePasswordField(user: any) {
    const { password, ...rest } = user;
    return rest;
  }

  async list(
    q?: string,
    page = 1,
    pageSize = 20,
  ) {
    const where: any = { role: 'MT', status: 'active' };
    if (q) {
      where.OR = [
        { email: { contains: q } },
        { username: { contains: q } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { user_id: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items: items.map(this.removePasswordField),
    };
  }

  async get(user_id: number) {
    const user = await this.prisma.user.findUnique({
      where: { user_id },
    });
    if (!user || user.role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }
    return this.removePasswordField(user);
  }

  async create(dto: CreateTechnicianDto) {
    const hashed = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          password: hashed,
          role: 'MT',
          signature_path: dto.signature_path,
        },
      });
      return this.removePasswordField(user);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Email or username already exists');
      }
      throw e;
    }
  }

  async update(user_id: number, dto: UpdateTechnicianDto) {
    const existing = await this.prisma.user.findUnique({ where: { user_id } });
    if (!existing || existing.role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    let password: string | undefined;
    if (dto.password) {
      password = await bcrypt.hash(dto.password, 10);
    }

    try {
      const user = await this.prisma.user.update({
        where: { user_id },
        data: {
          email: dto.email ?? undefined,
          username: dto.username ?? undefined,
          password: password ?? undefined,
          signature_path: dto.signature_path ?? undefined,
          role: 'MT',
        },
      });
      return this.removePasswordField(user);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Email or username already exists');
      }
      throw e;
    }
  }

async remove(user_id: number) {
  const existing = await this.prisma.user.findUnique({ where: { user_id } });
  if (!existing || existing.role !== 'MT') {
    throw new NotFoundException('Technician not found');
  }

  const user = await this.prisma.user.update({
    where: { user_id },
    data: { status: 'inactive' },
  });

  return this.removePasswordField(user);
}

}
