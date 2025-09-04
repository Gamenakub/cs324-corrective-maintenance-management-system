import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';

@Injectable()
export class SparePartService {
  constructor(private prisma: PrismaService) {}

  async list(query?: string, page = 1, pageSize = 20) {
    const where: any = { status: 'active' };
    if (query) {
      where.part_name = { contains: query };
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.sparePart.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { part_id: 'desc' },
      }),
      this.prisma.sparePart.count({ where }),
    ]);

    return { page, pageSize, total, items };
  }

  async get(part_id: number) {
    const part = await this.prisma.sparePart.findUnique({ where: { part_id } });
    if (!part || part.status !== 'active') {
      throw new NotFoundException('Spare part not found');
    }
    return part;
  }

  async create(dto: CreateSparePartDto) {
    try {
      return await this.prisma.sparePart.create({
        data: {
          part_name: dto.part_name,
          unit: dto.unit,
          quantity: dto.quantity,
          available: dto.available,
          status: 'active',
        },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Spare part already exists');
      }
      throw e;
    }
  }

  async update(part_id: number, dto: UpdateSparePartDto) {
    const existing = await this.prisma.sparePart.findUnique({ where: { part_id } });
    if (!existing) {
      throw new NotFoundException('Spare part not found');
    }

    return this.prisma.sparePart.update({
      where: { part_id },
      data: {
        part_name: dto.part_name ?? undefined,
        unit: dto.unit ?? undefined,
        quantity: dto.quantity ?? undefined,
        available: dto.available ?? undefined,
        status: dto.status ?? undefined,
      },
    });
  }

  async remove(part_id: number) {
    const existing = await this.prisma.sparePart.findUnique({ where: { part_id } });
    if (!existing) {
      throw new NotFoundException('Spare part not found');
    }

    return this.prisma.sparePart.update({
      where: { part_id },
      data: { status: 'inactive' },
    });
  }
}
