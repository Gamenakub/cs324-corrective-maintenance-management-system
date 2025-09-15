import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';

type RepairRequest = {
  repairRequestId: number;
  description: string;
  requestedBy: number;
  requestedTo: number;
  deadline: string;
  status: string;
  machine?: {
    serialNo: number;
    name: string;
    description: string | null;
  };
};

@Injectable()
export class RequestService {
  constructor(private prisma: PrismaService) {}

  private toObj(r: any): RepairRequest {
    const machine = r.machine
      ? {
          serialNo: r.machine.serial_no,
          name: r.machine.name,
          description: r.machine.description ?? null,
        }
      : undefined;

    return {
      repairRequestId: r.repair_request_id,
      description: r.description,
      requestedBy: r.requested_by,
      requestedTo: r.requested_to,
      deadline:
        r.deadline instanceof Date ? r.deadline.toISOString() : r.deadline,
      status: r.status,
      machine,
    };
  }

  async createMany(
    dto: CreateMaintenanceRequestsDto,
  ): Promise<CreateMaintenanceRequestsResponseDto> {
    const created = await this.prisma.$transaction(
      dto.requests.map((r) =>
        this.prisma.repairRequest.create({
          data: {
            description: r.description.trim(),
            requested_by: r.requestedBy,
            requested_to: r.requestedTo,
            deadline: new Date(r.deadline),
            status: 'PENDING',
          },
        }),
      ),
    );

    return {
      items: created.map(this.toObj),
    };
  }

  async list(params?: {
    status?: string;
    machineId?: string;
    requestedBy?: number;
  }): Promise<RepairRequest[]> {
    const rows = await this.prisma.repairRequest.findMany({
      where: {
        status: params?.status,
        requested_by: params?.requestedBy,
      },
      orderBy: { repair_request_id: 'desc' },
          include: {
      machines: { select: { serial_no: true, description: true, expected_date: true } },
    },
    });
    return rows.map(this.toObj);
  }

  async acceptRequest(repairRequestId: number): Promise<RepairRequest> {
    const request = await this.prisma.repairRequest.findUnique({
      where: { repair_request_id: repairRequestId },
    });

    if (!request) {
      throw new NotFoundException('Repair request not found');
    }

    if (request.status !== 'PENDING') {
      throw new BadRequestException('Only pending requests can be accepted');
    }

    const updated = await this.prisma.repairRequest.update({
      where: { repair_request_id: repairRequestId },
      data: {
        status: 'ACCEPTED',
      },
    });

    return this.toObj(updated);
  }
}
