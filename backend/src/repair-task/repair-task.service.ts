import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { AcceptTaskDto } from './dto/accept-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';

const TECHNICIAN_ROLE = 'MT';

type RepairTask = {
  taskNo: number;
  repairRequestId: number;
  technicianId: number;
  taskStatus: string;
  description: string | null;
  startTime: Date | null;
  endTime: Date | null;
};

@Injectable()
export class RepairTaskService {
  constructor(private prisma: PrismaService) {}

  private toObj(task: any): RepairTask {
    return {
      taskNo: task.task_no,
      repairRequestId: task.repair_request_id,
      technicianId: task.technician_id,
      taskStatus: task.task_status,
      description: task.description,
      startTime: task.start_time,
      endTime: task.end_time,
    };
  }

  async assign(dto: CreateRepairTasksDto, managerUserId: number) {
    const request = await this.prisma.repairRequest.findUnique({
      where: { repair_request_id: dto.repairRequestId },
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
          `Invalid technician(s): ${invalid.join(
            ', ',
          )} (must be active and role=MT)`,
        );
      }

      const nowIso = new Date().toISOString();
      const created = await Promise.all(
        dto.items.map((it) =>
          tx.repairTask.create({
            data: {
              repair_request_id: dto.repairRequestId,
              technician_id: it.technician_id,
              task_status: 'ASSIGNED',
              description: it.description ?? null,
              start_time: new Date(it.startTime ?? nowIso),
            },
          }),
        ),
      );

      await tx.repairRequest.update({
        where: { repair_request_id: dto.repairRequestId },
        data: { status: 'ASSIGNED' },
      });

      return {
        repairRequestId: dto.repairRequestId,
        tasks: created.map(this.toObj),
      };
    });
  }

  async acceptTask(dto: AcceptTaskDto, technicianUserId: number) {
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.taskNo },
      select: { task_no: true, technician_id: true, task_status: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You are not assigned to this task');
    }
    if (task.task_status !== 'ASSIGNED') {
      throw new BadRequestException('Task is not in ASSIGNED state');
    }

    const updated = await this.prisma.repairTask.update({
      where: { task_no: dto.taskNo },
      data: {
        task_status: 'IN_PROGRESS',
        start_time: new Date(),
      },
    });
    return this.toObj(updated);
  }

  async updateStatus(dto: UpdateRepairTaskDto, actorUserId: number) {
    const task = await this.prisma.repairTask.findUnique({
      where: { task_no: dto.taskNo },
    });
    if (!task) throw new NotFoundException('Task not found');

    if (task.technician_id !== actorUserId) {
      throw new ForbiddenException(
        'Only the assigned technician can update this task',
      );
    }

    const data: any = { task_status: dto.newStatus };
    if (dto.newStatus === 'DONE') {
      data.end_time = dto.endTime ? new Date(dto.endTime) : new Date();
    }

    const updated = await this.prisma.repairTask.update({
      where: { task_no: dto.taskNo },
      data,
    });
    return this.toObj(updated);
  }

  async listByRequest(repairRequestId: number) {
    const rows = await this.prisma.repairTask.findMany({
      where: { repair_request_id: repairRequestId },
      orderBy: { task_no: 'asc' },
    });
    return rows.map(this.toObj);
  }

  async myTasks(technicianUserId: number, status?: string) {
    const rows = await this.prisma.repairTask.findMany({
      where: {
        technician_id: technicianUserId,
        ...(status ? { task_status: status } : {}),
      },
      orderBy: [{ task_status: 'asc' }, { task_no: 'asc' }],
    });
    return rows.map(this.toObj);
  }
}
