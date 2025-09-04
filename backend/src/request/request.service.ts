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
    const created = await this.prisma.$transaction(
      dto.requests.map((r) =>
        this.prisma.request.create({
          data: {
            machine_id: r.machine_id,
            description: r.description.trim(),
            requested_by: r.requested_by,
            deadline: new Date(r.deadline),
            status: 'pending',
          },
        }),
      ),
    );

    return {
      items: created.map((it) => ({
        id: it.id,
        machine_id: it.machine_id,
        description: it.description,
        requested_by: it.requested_by,
        deadline: it.deadline.toISOString(),
        status: it.status,
      })),
    };
  }

  async list(params?: { status?: string; machine_id?: string, requested_by?: number }) {
    return this.prisma.request.findMany({
      where: {
        status: params?.status,
        machine_id: params?.machine_id,
      },
      orderBy: { id: 'desc' },
    });
  }
}
