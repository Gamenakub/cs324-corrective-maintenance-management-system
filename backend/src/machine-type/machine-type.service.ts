import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';

@Injectable()
export class MachineTypeService {
  constructor(private prisma: PrismaService) {}

  async list(q?: string) {
    const where: any = { status: 'active' };
    if (q) {
      where.OR = [
        { machine_type: { contains: q } },
        { description: { contains: q } },
      ];
    }
    return this.prisma.machineType.findMany({
      where,
      orderBy: { machine_type: 'asc' },
    });
  }

  async get(machine_type: string) {
    const mt = await this.prisma.machineType.findUnique({ where: { machine_type } });
    if (!mt || mt.status !== 'active') {
      throw new NotFoundException('Machine type not found');
    }
    return mt;
  }

  async create(dto: CreateMachineTypeDto) {
    try {
      return await this.prisma.machineType.create({
        data: {
          machine_type: dto.machine_type,
          description: dto.description,
          status: 'active',
        },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
  }

  async update(machine_type: string, dto: UpdateMachineTypeDto) {
    const existing = await this.prisma.machineType.findUnique({ where: { machine_type } });
    if (!existing) {
      throw new NotFoundException('Machine type not found');
    }

    return this.prisma.machineType.update({
      where: { machine_type },
      data: {
        description: dto.description ?? undefined,
        machine_type: dto.machine_type ?? undefined,
        status: dto.status ?? undefined,
      },
    });
  }

  async remove(machine_type: string) {
    const existing = await this.prisma.machineType.findUnique({ where: { machine_type } });
    if (!existing) {
      throw new NotFoundException('Machine type not found');
    }

    return this.prisma.machineType.update({
      where: { machine_type },
      data: { status: 'inactive' },
    });
  }
}
