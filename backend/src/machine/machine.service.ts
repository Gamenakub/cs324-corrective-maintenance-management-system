import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

@Injectable()
export class MachineService {
  constructor(private prisma: PrismaService) {}

  async list(query?: string, page = 1, pageSize = 20) {
    const where: any = { status: 'active' };
    if (query) {
      where.OR = [
        { serial_no: { contains: query } },
        { name: { contains: query } },
        { machine_type: { contains: query } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.machine.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { serial_no: 'desc' },
      }),
      this.prisma.machine.count({ where }),
    ]);

    return { page, pageSize, total, items };
  }

  async get(serial_no: string) {
    const machine = await this.prisma.machine.findUnique({ where: { serial_no } });
    if (!machine || machine.status !== 'active') {
      throw new NotFoundException('Machine not found');
    }
    return machine;
  }

  async create(dto: CreateMachineDto) {
    try {
      return await this.prisma.machine.create({
        data: {
          serial_no: dto.serial_no,
          name: dto.name,
          machine_type: dto.machine_type,
          description: dto.description,
        },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Machine with this serial_no already exists');
      }
      throw e;
    }
  }

  async update(serial_no: string, dto: UpdateMachineDto) {
    const existing = await this.prisma.machine.findUnique({ where: { serial_no } });
    if (!existing) {
      throw new NotFoundException('Machine not found');
    }

    try {
      return await this.prisma.machine.update({
        where: { serial_no },
        data: {
          name: dto.name ?? undefined,
          machine_type: dto.machine_type ?? undefined,
          description: dto.description ?? undefined,
          status: dto.status ?? undefined,
        },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Duplicate machine data');
      }
      throw e;
    }
  }

  async remove(serial_no: string) {
    const existing = await this.prisma.machine.findUnique({ where: { serial_no } });
    if (!existing) {
      throw new NotFoundException('Machine not found');
    }

    return await this.prisma.machine.update({
      where: { serial_no },
      data: { status: 'inactive' },
    });
  }
}
