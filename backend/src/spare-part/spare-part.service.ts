import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';

type SparePart = {
  partId: number;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
  status: string;
};

@Injectable()
export class SparePartService {
  constructor(private prisma: PrismaService) {}

  private toObj(p: any): SparePart {
    return {
      partId: p.part_id,
      partName: p.part_name,
      unit: p.unit,
      quantity: p.quantity,
      available: p.available,
      status: p.status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const where: any = { status: 'active' };
    if (query) {
      where.part_name = { contains: query, mode: 'insensitive' };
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

    return {
      page,
      pageSize,
      total,
      items: items.map(this.toObj),
    };
  }

  async get(partId: number): Promise<SparePart> {
    const part = await this.prisma.sparePart.findUnique({
      where: { part_id: partId },
    });
    if (!part || part.status !== 'active') {
      throw new NotFoundException('Spare part not found');
    }
    return this.toObj(part);
  }

  async create(dto: CreateSparePartDto): Promise<SparePart> {
    try {
      const p = await this.prisma.sparePart.create({
        data: {
          part_name: dto.partName,
          unit: dto.unit,
          quantity: dto.quantity,
          available: dto.available,
          status: 'active',
        },
      });
      return this.toObj(p);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Spare part already exists');
      }
      throw e;
    }
  }

  async update(partId: number, dto: UpdateSparePartDto): Promise<SparePart> {
    const existing = await this.prisma.sparePart.findUnique({
      where: { part_id: partId },
    });
    if (!existing) {
      throw new NotFoundException('Spare part not found');
    }

    const p = await this.prisma.sparePart.update({
      where: { part_id: partId },
      data: {
        part_name: dto.partName ?? undefined,
        unit: dto.unit ?? undefined,
        quantity: dto.quantity ?? undefined,
        available: dto.available ?? undefined,
        status: dto.status ?? undefined,
      },
    });
    return this.toObj(p);
  }

  async remove(partId: number): Promise<SparePart> {
    const existing = await this.prisma.sparePart.findUnique({
      where: { part_id: partId },
    });
    if (!existing) {
      throw new NotFoundException('Spare part not found');
    }

    const p = await this.prisma.sparePart.update({
      where: { part_id: partId },
      data: { status: 'inactive' },
    });
    return this.toObj(p);
  }
}
