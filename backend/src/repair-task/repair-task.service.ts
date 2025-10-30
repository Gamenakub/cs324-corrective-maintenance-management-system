import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { withTx } from '../db/tx';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';
import { RepairTaskStatus } from './enums/repair-task-status.enum';
import { RepairTaskRepository, TaskRow } from './repair-task.repository';
import { RepairTaskResponseDto } from './dto/repair-task-response.dto';

const TECHNICIAN_ROLE = 'MT';

@Injectable()
export class RepairTaskService {
  constructor(
    private readonly db: DbService,
    private readonly repo: RepairTaskRepository,
  ) { }

private toObj = (t: any): RepairTaskResponseDto => {
  const machine = t.machine_id ? {
    machineId: t.machine_id,
    machineTypeId: t.machine_type_id,
    serialNo: t.serial_no ?? null,
    description: t.req_description ?? t.description ?? null,
    expectedDate: t.expected_date
      ? new Date(t.expected_date).toISOString()
      : null,
    machineName: t.machine_name ?? null,
  } : null;

  return {
    taskNo: t.task_no,
    repairRequestId: t.repair_request_id,
    technicianId: t.technician,
    taskStatus: t.task_status as RepairTaskStatus,
    startTime: t.start_date,
    endTime: t.end_date,
    machine,
    remark: t.remark
  };
};

  // สร้างงานซ่อมให้ช่างหลายคนในคำขอเดียว
  async assign(dto: CreateRepairTasksDto, managerUserId: string) {
    const exists = await this.repo.existsRequest(dto.repairRequestId);
    if (!exists) throw new NotFoundException('Repair request not found');

    return withTx(this.db, async (conn) => {
      const techIds = dto.items.map(i => String(i.userId));
      if (!techIds.length) throw new BadRequestException('No technician items');

      // เช็คสิทธิ์ช่างว่า role=MT และ active
      const techs = await this.repo.findUsersByIdsTx(conn, techIds);
      const ok = new Set(techs.filter(t => t.role === TECHNICIAN_ROLE && t.status === 'active').map(t => t.user_id));
      const invalid = techIds.filter(id => !ok.has(id));
      if (invalid.length) {
        throw new BadRequestException(`Invalid technician(s): ${invalid.join(', ')} (must be active and role=MT)`);
      }

      const now = new Date();

      for (const it of dto.items) {
        const result = await this.repo.insertTaskTx(conn, {
          repairRequestId: dto.repairRequestId,
          technicianId: String(it.userId),
          status: RepairTaskStatus.NEW,
          startDate: it.startTime ? new Date(it.startTime) : now,
        });

        const taskNo = await this.repo.getLastInsertIdTx(conn);

        if (it.machineId) {
          await this.repo.insertMachineTaskListTx(conn, {
            machineId: it.machineId,
            repairRequestId: dto.repairRequestId,
            taskNo: taskNo,
            description: it.description ?? '',
            expectedDate: it.expectedDate ? new Date(it.expectedDate) : null,
          });
        }
    
      await this.repo.insertStatusLogTx(
        conn,
          taskNo,
          dto.repairRequestId,
          `repair task-${RepairTaskStatus.NEW}`,
        );
      }

      const created = await this.repo.findTasksByRequestTx(conn, dto.repairRequestId);
      return { repairRequestId: dto.repairRequestId, tasks: created.map(this.toObj) };
    });
  }

  // ช่างกดรับงาน
  async acceptTask(taskNo: number, technicianUserId: string) {
    const task = await this.repo.findTask(taskNo);
    if (!task) throw new NotFoundException('Task not found');
    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You are not assigned to this task');
    }
    if (task.task_status !== RepairTaskStatus.NEW) {
      throw new BadRequestException('Task is not in NEW state');
    }

    await this.repo.setInProgress(taskNo);
          await this.repo.insertStatusLog(
          taskNo,
          task.repair_request_id,
          `repair task-${RepairTaskStatus.IN_PROGRESS}`,
        );
    const updated = await this.repo.findTask(taskNo);
    return this.toObj(updated!);
  }

  async completeTask(taskNo: number, technicianUserId: string, remark?: string) {
  const task = await this.repo.findTask(taskNo);
  if (!task) throw new NotFoundException('Task not found');

  if (task.technician_id !== technicianUserId) {
    throw new ForbiddenException('You are not assigned to this task');
  }


  if (task.task_status !== RepairTaskStatus.IN_PROGRESS) {
    throw new BadRequestException('Task must be IN_PROGRESS to complete');
  }

  await this.repo.completeTask(
    taskNo,
    remark
  );

      await this.repo.insertStatusLog(
        taskNo,
          task.repair_request_id,
          `repair task-${RepairTaskStatus.COMPLETED}`,
        );
  const updated = await this.repo.findTask(taskNo);
  return this.toObj(updated!);
}

  // // อัปเดตสถานะงาน
  // async updateStatus(dto: UpdateRepairTaskDto, actorUserId: string) {
  //   const current = await this.repo.findTask(dto.taskNo);
  //   if (!current) throw new NotFoundException('Task not found');
  //   if (current.technician_id !== actorUserId) {
  //     throw new ForbiddenException('Only the assigned technician can update this task');
  //   }

  //   const sets: string[] = ['task_status = ?'];
  //   const params: any[] = [dto.newStatus as RepairTaskStatus];

  //   if (dto.newStatus === RepairTaskStatus.COMPLETE) {
  //     sets.push('end_date = ?');
  //     params.push(dto.endTime ? new Date(dto.endTime) : new Date());
  //   }

  //   await this.repo.updateStatus(dto.taskNo, sets, params);

  //   if (dto.newStatus === RepairTaskStatus.COMPLETE) {
  //     await this.repo.insertStatusLog(dto.taskNo, current.repair_request_id, RepairTaskStatus.COMPLETE);
  //   }

  //   const updated = await this.repo.findTask(dto.taskNo);
  //   return this.toObj(updated!);
  // }

  // ดูงานทั้งหมดของคำขอหนึ่ง
  async listByRequest(repairRequestId: number) {
    const rows = await this.repo.listByRequest(repairRequestId);
    return rows.map(this.toObj);
  }

  // ดูงานของช่างตามสถานะ
  async myTasks(technicianUserId: string, status?: RepairTaskStatus) {
    const rows = await this.repo.myTasks(technicianUserId, status);
    return rows.map((r) => this.toObj(r));
  }

  async getDetail(taskNo: number) {
    const task = await this.repo.findTaskByTaskNo(taskNo)
    return this.toObj(task);
  }
}
