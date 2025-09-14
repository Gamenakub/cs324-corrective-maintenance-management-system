import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';

type MachineType = {
  machineType: string;
  description: string | null;
  status: string;
};

@Injectable()
export class MachineTypeService {
  constructor(private prisma: PrismaService) {}

  private toObj(mt: any): MachineType {
    return {
      machineType: mt.machine_type,
      description: mt.description,
      status: mt.status,
    };
  }

  async list(q?: string) {
    const where: any = { status: 'active' };
    if (q) {
      where.OR = [
        { machine_type: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }
    const rows = await this.prisma.machineType.findMany({
      where,
      orderBy: { machine_type: 'asc' },
    });

    return {
      items: rows.map(this.toObj),
    };
  }

  async get(machineType: string): Promise<MachineType> {
    const mt = await this.prisma.machineType.findUnique({
      where: { machine_type: machineType },
    });
    if (!mt || mt.status !== 'active') {
      throw new NotFoundException('Machine type not found');
    }
    return this.toObj(mt);
  }

  async create(dto: CreateMachineTypeDto): Promise<MachineType> {
    try {
      const mt = await this.prisma.machineType.create({
        data: {
          machine_type: dto.machineType,
          description: dto.description,
          status: 'active',
        },
      });
      return this.toObj(mt);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
  }

  async update(machineType: string, dto: UpdateMachineTypeDto): Promise<MachineType> {
    const existing = await this.prisma.machineType.findUnique({
      where: { machine_type: machineType },
    });
    if (!existing) {
      throw new NotFoundException('Machine type not found');
    }

    const mt = await this.prisma.machineType.update({
      where: { machine_type: machineType },
      data: {
        description: dto.description ?? undefined,
        machine_type: dto.machineType ?? undefined,
        status: dto.status ?? undefined,
      },
    });
    return this.toObj(mt);
  }

  async remove(machineType: string): Promise<MachineType> {
    const existing = await this.prisma.machineType.findUnique({
      where: { machine_type: machineType },
    });
    if (!existing) {
      throw new NotFoundException('Machine type not found');
    }

    const mt = await this.prisma.machineType.update({
      where: { machine_type: machineType },
      data: { status: 'inactive' },
    });
    return this.toObj(mt);
  }
}
