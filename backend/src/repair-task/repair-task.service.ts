import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { AcceptTaskDto } from './dto/accept-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';
import { withTx } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';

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

type TaskRow = {
  task_no: number;
  repair_request_id: number;
  technician_id: number;
  task_status: string;
  description: string | null;
  start_time: Date | null;
  end_time: Date | null;
};

@Injectable()
export class RepairTaskService {
  constructor(private readonly db: DbService) {}

  private toObj = (t: TaskRow): RepairTask => ({
    taskNo: t.task_no,
    repairRequestId: t.repair_request_id,
    technicianId: t.technician_id,
    taskStatus: t.task_status,
    description: t.description,
    startTime: t.start_time,
    endTime: t.end_time,
  });

  async assign(dto: CreateRepairTasksDto, managerUserId: number) {
    const reqRows = await this.db.queryRows<{ repair_request_id: number }>(
      `SELECT repair_request_id FROM repair_request WHERE repair_request_id = ? LIMIT 1`,
      [dto.repairRequestId],
    );
    if (!reqRows[0]) throw new NotFoundException('Repair request not found');

    return withTx(this.db, async (conn) => {
      const techIds = dto.items.map((i) => i.technician_id);
      if (!techIds.length) {
        throw new BadRequestException('No technician items');
      }

      const placeholders = techIds.map(() => '?').join(',');
      const techs = await queryRowsTx<{ id: number; role: string; status: string }>(
        conn,
        `SELECT id, role, status FROM users WHERE id IN (${placeholders})`,
        techIds,
      );
      const ok = new Set(techs.filter((t) => t.role === TECHNICIAN_ROLE && t.status === 'active').map((t) => t.id));
      const invalid = techIds.filter((id) => !ok.has(id));
      if (invalid.length) {
        throw new BadRequestException(`Invalid technician(s): ${invalid.join(', ')} (must be active and role=MT)`);
      }

      const nowIso = new Date().toISOString();
      for (const it of dto.items) {
        await execTx(
          conn,
          `INSERT INTO repair_task
             (repair_request_id, technician_id, task_status, description, start_time)
           VALUES (?, ?, 'ASSIGNED', ?, ?)`,
          [dto.repairRequestId, it.technician_id, it.description ?? null, new Date(it.startTime ?? nowIso)],
        );
      }

      await execTx(
        conn,
        `UPDATE repair_request SET status = 'ASSIGNED' WHERE repair_request_id = ?`,
        [dto.repairRequestId],
      );

      const created = await queryRowsTx<TaskRow>(
        conn,
        `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
         FROM repair_task
         WHERE repair_request_id = ?
         ORDER BY task_no ASC`,
        [dto.repairRequestId],
      );

      return {
        repairRequestId: dto.repairRequestId,
        tasks: created.map(this.toObj),
      };
    });
  }

  async acceptTask(dto: AcceptTaskDto, technicianUserId: number) {
    const rows = await this.db.queryRows<Pick<TaskRow, 'task_no' | 'technician_id' | 'task_status'>>(
      `SELECT task_no, technician_id, task_status
       FROM repair_task
       WHERE task_no = ? LIMIT 1`,
      [dto.taskNo],
    );
    const task = rows[0];
    if (!task) throw new NotFoundException('Task not found');
    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You are not assigned to this task');
    }
    if (task.task_status !== 'ASSIGNED') {
      throw new BadRequestException('Task is not in ASSIGNED state');
    }

    await this.db.exec(
      `UPDATE repair_task
         SET task_status = 'IN_PROGRESS', start_time = NOW()
       WHERE task_no = ?`,
      [dto.taskNo],
    );

    const [updated] = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
       FROM repair_task WHERE task_no = ?`,
      [dto.taskNo],
    );
    return this.toObj(updated);
  }

  async updateStatus(dto: UpdateRepairTaskDto, actorUserId: number) {
    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
       FROM repair_task WHERE task_no = ? LIMIT 1`,
      [dto.taskNo],
    );
    const task = rows[0];
    if (!task) throw new NotFoundException('Task not found');
    if (task.technician_id !== actorUserId) {
      throw new ForbiddenException('Only the assigned technician can update this task');
    }

    const sets: string[] = ['task_status = ?'];
    const params: any[] = [dto.newStatus];

    if (dto.newStatus === 'DONE') {
      sets.push('end_time = ?');
      params.push(dto.endTime ? new Date(dto.endTime) : new Date());
    }

    await this.db.exec(
      `UPDATE repair_task SET ${sets.join(', ')} WHERE task_no = ?`,
      [...params, dto.taskNo],
    );

    const [updated] = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
       FROM repair_task WHERE task_no = ?`,
      [dto.taskNo],
    );
    return this.toObj(updated);
  }

  async listByRequest(repairRequestId: number) {
    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
       FROM repair_task
       WHERE repair_request_id = ?
       ORDER BY task_no ASC`,
      [repairRequestId],
    );
    return rows.map(this.toObj);
  }

  async myTasks(technicianUserId: number, status?: string) {
    const where = status ? `WHERE technician_id = ? AND task_status = ?` : `WHERE technician_id = ?`;
    const params = status ? [technicianUserId, status] : [technicianUserId];

    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, description, start_time, end_time
       FROM repair_task
       ${where}
       ORDER BY task_status ASC, task_no ASC`,
      params,
    );
    return rows.map(this.toObj);
  }
}
