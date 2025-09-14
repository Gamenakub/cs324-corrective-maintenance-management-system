import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';

type Machine = {
  serialNo: string;
  name: string;
  machineType: string;
  description: string | null;
  status: string;
};

@Injectable()
export class MachineService {
  constructor(private prisma: PrismaService) {}

  private toObj(m: any): Machine {
    return {
      serialNo: m.serial_no,
      name: m.name,
      machineType: m.machine_type,
      description: m.description,
      status: m.status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const where: any = { status: 'active' };
    if (query) {
      where.OR = [
        { serial_no: { contains: query, mode: 'insensitive' } },
        { name: { contains: query, mode: 'insensitive' } },
        { machine_type: { contains: query, mode: 'insensitive' } },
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

    return {
      page,
      pageSize,
      total,
      items: items.map(this.toObj),
    };
  }

  async get(serialNo: string): Promise<Machine> {
    const machine = await this.prisma.machine.findUnique({
      where: { serial_no: serialNo },
    });
    if (!machine || machine.status !== 'active') {
      throw new NotFoundException('Machine not found');
    }
    return this.toObj(machine);
  }

  async create(dto: CreateMachineDto): Promise<Machine> {
    try {
      const m = await this.prisma.machine.create({
        data: {
          serial_no: dto.serialNo,
          name: dto.name,
          machine_type: dto.machineType,
          description: dto.description,
          status: 'active',
        },
      });
      return this.toObj(m);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Machine with this serialNo already exists');
      }
      throw e;
    }
  }

  async update(serialNo: string, dto: UpdateMachineDto): Promise<Machine> {
    const existing = await this.prisma.machine.findUnique({
      where: { serial_no: serialNo },
    });
    if (!existing) {
      throw new NotFoundException('Machine not found');
    }

    try {
      const m = await this.prisma.machine.update({
        where: { serial_no: serialNo },
        data: {
          name: dto.name ?? undefined,
          machine_type: dto.machineType ?? undefined,
          description: dto.description ?? undefined,
          status: dto.status ?? undefined,
        },
      });
      return this.toObj(m);
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Duplicate machine data');
      }
      throw e;
    }
  }

  async remove(serialNo: string): Promise<Machine> {
    const existing = await this.prisma.machine.findUnique({
      where: { serial_no: serialNo },
    });
    if (!existing) {
      throw new NotFoundException('Machine not found');
    }

    const m = await this.prisma.machine.update({
      where: { serial_no: serialNo },
      data: { status: 'inactive' },
    });
    return this.toObj(m);
  }
}
