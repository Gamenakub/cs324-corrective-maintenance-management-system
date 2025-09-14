import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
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

@Injectable()
export class MaintenanceTechnicianService {
  constructor(private prisma: PrismaService) {}

  private toObj(u: any): Technician {
    return {
      userId: u.user_id,
      email: u.email,
      username: u.username,
      role: u.role,
      signaturePath: u.signature_path,
      status: u.status,
    };
  }

  async list(q?: string, page = 1, pageSize = 20): Promise<{
    page: number; pageSize: number; total: number; items: Technician[];
  }> {
    const where: any = { role: 'MT', status: 'active' };
    if (q) {
      where.OR = [
        { email: { contains: q, mode: 'insensitive' } },
        { username: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { user_id: 'desc' },
        select: {
          user_id: true,
          email: true,
          username: true,
          role: true,
          signature_path: true,
          status: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { page, pageSize, total, items: items.map(this.toObj) };
  }

  async get(userId: number): Promise<Technician> {
    const u = await this.prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        email: true,
        username: true,
        role: true,
        signature_path: true,
        status: true,
      },
    });
    if (!u || u.role !== 'MT' || u.status !== 'active') {
      throw new NotFoundException('Technician not found');
    }
    return this.toObj(u);
  }

  async create(dto: CreateTechnicianDto): Promise<Technician> {
    const hashed = await bcrypt.hash(dto.password, 10);
    try {
      const u = await this.prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          password: hashed,
          role: 'MT',
          status: 'active',
          signature_path: dto.signaturePath ?? null,
        },
        select: {
          user_id: true,
          email: true,
          username: true,
          role: true,
          signature_path: true,
          status: true,
        },
      });
      return this.toObj(u);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Email or username already exists');
      }
      throw e;
    }
  }

  async update(userId: number, dto: UpdateTechnicianDto): Promise<Technician> {
    const existing = await this.prisma.user.findUnique({
      where: { user_id: userId },
      select: { user_id: true, role: true, status: true },
    });
    if (!existing || existing.role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    const password = dto.password ? await bcrypt.hash(dto.password, 10) : undefined;

    try {
      const u = await this.prisma.user.update({
        where: { user_id: userId },
        data: {
          email: dto.email ?? undefined,
          username: dto.username ?? undefined,
          password: password ?? undefined,
          signature_path: dto.signaturePath ?? undefined,
          role: 'MT',
        },
        select: {
          user_id: true,
          email: true,
          username: true,
          role: true,
          signature_path: true,
          status: true,
        },
      });
      return this.toObj(u);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Email or username already exists');
      }
      throw e;
    }
  }

  async remove(userId: number): Promise<Technician> {
    const existing = await this.prisma.user.findUnique({
      where: { user_id: userId },
      select: { user_id: true, role: true },
    });
    if (!existing || existing.role !== 'MT') {
      throw new NotFoundException('Technician not found');
    }

    const u = await this.prisma.user.update({
      where: { user_id: userId },
      data: { status: 'inactive' },
      select: {
        user_id: true,
        email: true,
        username: true,
        role: true,
        signature_path: true,
        status: true,
      },
    });
    return this.toObj(u);
  }
}
