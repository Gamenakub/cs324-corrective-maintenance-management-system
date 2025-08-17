import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';

@Injectable()
export class RequestService {
  constructor(private prisma: PrismaService) {}

  async createMany(
    dto: CreateMaintenanceRequestsDto,
  ): Promise<CreateMaintenanceRequestsResponseDto> {
    //สร้างรายการทั้งหมดและคืน id กลับมาด้วย $transaction
    const created = await this.prisma.$transaction(
      dto.requests.map((r) =>
        this.prisma.request.create({
          data: {
            machineId: r.machineId,
            description: r.description.trim(),
            deadline: new Date(r.deadline),
            status: 'pending',
          },
        }),
      ),
    );

    return {
      items: created.map((it) => ({
        id: it.id,
        machineId: it.machineId,
        description: it.description,
        deadline: it.deadline.toISOString(),
        status: it.status,
      })),
    };
  }

  async list(params?: { status?: string; machineId?: string }) {
    return this.prisma.request.findMany({
      where: {
        status: params?.status,
        machineId: params?.machineId,
      },
      orderBy: { id: 'desc' },
    });
  }
}
