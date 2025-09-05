// src/repair-task/repair-task.service.ts
import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { AcceptTaskDto } from './dto/accept-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';

const TECHNICIAN_ROLE = 'MT';

@Injectable()
export class RepairTaskService {
  constructor(private prisma: PrismaService) {}

  async assign(dto: CreateRepairTasksDto, managerUserId: number) {
    const request = await this.prisma.repairRequest.findUnique({
      where: { repair_request_id: dto.repair_request_id },
    });
    if (!request) throw new NotFoundException('Repair request not found');

    return this.prisma.$transaction(async (tx) => {
      const techIds = dto.items.map((i) => i.technician_id);

      const techs = await tx.user.findMany({
        where: {
          user_id: { in: techIds },
          status: 'active',
        },
        select: { user_id: true, role: true },
      });

      const okTechIds = new Set(
        techs.filter((t) => t.role === TECHNICIAN_ROLE).map((t) => t.user_id),
      );

      const invalid = techIds.filter((id) => !okTechIds.has(id));
      if (invalid.length) {
        throw new BadRequestException(
          `Invalid technician(s): ${invalid.join(', ')} (must be active and role=MT)`,
        );
      }

      const nowIso = new Date().toISOString();
      const created = await Promise.all(
        dto.items.map((it) =>
          tx.repairTask.create({
            data: {
              repair_request_id: dto.repair_request_id,
              technician_id: it.technician_id,
              task_status: 'ASSIGNED',
              description: it.description ?? null,
              start_time: new Date(it.start_time ?? nowIso),
            },
          }),
        ),
      );

      await tx.repairRequest.update({
        where: { repair_request_id: dto.repair_request_id },
        data: { status: 'assigned' },
      });

      return { request_id: dto.repair_request_id, tasks: created };
    });
  }

  async acceptTask(dto: AcceptTaskDto, technicianUserId: number) {
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.task_no },
      select: { task_no: true, technician_id: true, task_status: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You are not assigned to this task');
    }
    if (task.task_status !== 'ASSIGNED') {
      throw new BadRequestException('Task is not in ASSIGNED state');
    }

    return this.prisma.repairTask.update({
      where: { task_no: dto.task_no },
      data: {
        task_status: 'IN_PROGRESS',
        start_time: new Date(),
      },
    });
  }

  async updateStatus(dto: UpdateRepairTaskDto, actorUserId: number) {
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.task_no },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (task.technician_id !== actorUserId) {
      throw new ForbiddenException('Only the assigned technician can update this task');
    }

    const data: any = { task_status: dto.new_status };
    if (dto.new_status === 'DONE') {
      data.end_time = dto.end_time ? new Date(dto.end_time) : new Date();
    }

    return this.prisma.repairTask.update({
      where: { task_no: dto.task_no },
      data,
    });
  }

  async listByRequest(repair_request_id: number) {
    return this.prisma.repairTask.findMany({
      where: { repair_request_id },
      orderBy: { task_no: 'asc' },
    });
  }

  async myTasks(technicianUserId: number, status?: string) {
    return this.prisma.repairTask.findMany({
      where: {
        technician_id: technicianUserId,
        ...(status ? { task_status: status } : {}),
      },
      orderBy: [{ task_status: 'asc' }, { task_no: 'asc' }],
    });
  }
}
