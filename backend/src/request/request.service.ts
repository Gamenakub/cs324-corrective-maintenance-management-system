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
  serialNo: string;
  description: string;
  requestedBy: number;
  requestedTo: number;
  deadline: string;
  status: string;
};

@Injectable()
export class RequestService {
  constructor(private prisma: PrismaService) {}

  private toObj(r: any): RepairRequest {
    return {
      repairRequestId: r.repair_request_id,
      serialNo: r.serial_no,
      description: r.description,
      requestedBy: r.requested_by,
      requestedTo: r.requested_to,
      deadline: r.deadline instanceof Date ? r.deadline.toISOString() : r.deadline,
      status: r.status,
    };
  }

  async createMany(
    dto: CreateMaintenanceRequestsDto,
  ): Promise<CreateMaintenanceRequestsResponseDto> {
    const created = await this.prisma.$transaction(
      dto.requests.map((r) =>
        this.prisma.repairRequest.create({
          data: {
            serial_no: r.serialNo,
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
        serial_no: params?.machineId,
        requested_by: params?.requestedBy,
      },
      orderBy: { serial_no: 'desc' },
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
