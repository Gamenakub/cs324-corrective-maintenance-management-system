import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { AcceptTaskDto } from './dto/accept-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';
import { withTx } from '../db/tx';
import { queryRowsTx, execTx } from '../db/tx-helper';
import { RepairTaskStatus } from './enums/repair-task-status.enum';
import { SubmitTaskDto } from './dto/submit-task.dto';
const TECHNICIAN_ROLE = 'MT';

type RepairTask = {
  taskNo: number;
  repairRequestId: number;
  technicianId: string;
  taskStatus: RepairTaskStatus;
  startTime: Date | null;
  endTime: Date | null;
};

type TaskRow = {
  task_no: number;
  repair_request_id: number;
  technician_id: string;
  task_status: RepairTaskStatus;
  start_date: Date | null;
  end_date: Date | null;
};

@Injectable()
export class RepairTaskService {
  constructor(private readonly db: DbService) {}

  private toObj = (t: TaskRow): RepairTask => ({
    taskNo: t.task_no,
    repairRequestId: t.repair_request_id,
    technicianId: t.technician_id,
    taskStatus: t.task_status,
    startTime: t.start_date,
    endTime: t.end_date,
  });

  async assign(dto: CreateRepairTasksDto, managerUserId: string) {
    const reqRows = await this.db.queryRows<{ repair_request_id: number }>(
      `SELECT repair_request_id FROM Repair_Request WHERE repair_request_id = ? LIMIT 1`,
      [dto.repairRequestId],
    );
    if (!reqRows[0]) throw new NotFoundException('Repair request not found');

    return withTx(this.db, async (conn) => {
      const techIds = dto.items.map((i) => String(i.technician_id));
      if (!techIds.length) throw new BadRequestException('No technician items');

      const placeholders = techIds.map(() => '?').join(',');
      const techs = await queryRowsTx<{ user_id: string; role: string; status: string }>(
        conn,
        `SELECT user_id, role, status FROM User WHERE user_id IN (${placeholders})`,
        techIds,
      );
      const ok = new Set(techs.filter(t => t.role === TECHNICIAN_ROLE && t.status === 'active').map(t => t.user_id));
      const invalid = techIds.filter(id => !ok.has(id));
      if (invalid.length) {
        throw new BadRequestException(`Invalid technician(s): ${invalid.join(', ')} (must be active and role=MT)`);
      }

      const now = new Date();
      for (const it of dto.items) {
        await execTx(
          conn,
          `INSERT INTO Repair_Task
             (repair_request_id, technician_id, task_status, start_date, end_date)
           VALUES (?, ?, ?, ?, NULL)`,
          [
            dto.repairRequestId,
            String(it.technician_id),
            RepairTaskStatus.NEW,
            it.startTime ? new Date(it.startTime) : now,
          ],
        );
      }

      await execTx(
        conn,
        `UPDATE Repair_Request SET status = 'assigned' WHERE repair_request_id = ?`,
        [dto.repairRequestId],
      );

      const created = await queryRowsTx<TaskRow>(
        conn,
        `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
         FROM Repair_Task
         WHERE repair_request_id = ?
         ORDER BY task_no ASC`,
        [dto.repairRequestId],
      );

      return { repairRequestId: dto.repairRequestId, tasks: created.map(this.toObj) };
    });
  }

  async acceptTask(dto: AcceptTaskDto, technicianUserId: string) {
    const rows = await this.db.queryRows<Pick<TaskRow, 'task_no' | 'technician_id' | 'task_status'>>(
      `SELECT task_no, technician_id, task_status
       FROM Repair_Task
       WHERE task_no = ? LIMIT 1`,
      [dto.taskNo],
    );
    const task = rows[0];
    if (!task) throw new NotFoundException('Task not found');
    if (task.technician_id !== technicianUserId) {
      throw new ForbiddenException('You are not assigned to this task');
    }
    if (task.task_status !== RepairTaskStatus.NEW) {
      throw new BadRequestException('Task is not in NEW state');
    }

    await this.db.exec(
      `UPDATE Repair_Task
         SET task_status = ?, start_date = NOW()
       WHERE task_no = ?`,
      [RepairTaskStatus.IN_PROGRESS, dto.taskNo],
    );

    const [updated] = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task WHERE task_no = ?`,
      [dto.taskNo],
    );
    return this.toObj(updated);
  }

  async updateStatus(dto: UpdateRepairTaskDto, actorUserId: string) {
    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
      FROM Repair_Task WHERE task_no = ? LIMIT 1`,
      [dto.taskNo],
    );
    const task = rows[0];
    if (!task) throw new NotFoundException('Task not found');
    if (task.technician_id !== actorUserId) {
      throw new ForbiddenException('Only the assigned technician can update this task');
    }

    const sets: string[] = ['task_status = ?'];
    const params: any[] = [dto.newStatus as RepairTaskStatus];

    if (dto.newStatus === RepairTaskStatus.COMPLETE) {
      sets.push('end_date = ?');
      params.push(dto.endTime ? new Date(dto.endTime) : new Date());
    }

    await this.db.exec(
      `UPDATE Repair_Task SET ${sets.join(', ')} WHERE task_no = ?`,
      [...params, dto.taskNo],
    );

    if (dto.newStatus === RepairTaskStatus.COMPLETE) {
      await this.db.exec(
        `INSERT INTO Status_Log (task_no, repair_request_id, status, datetime)
        VALUES (?, ?, ?, NOW())`,
        [dto.taskNo, task.repair_request_id, RepairTaskStatus.COMPLETE],
      );
    }

    const [updated] = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
      FROM Repair_Task WHERE task_no = ?`,
      [dto.taskNo],
    );
    return this.toObj(updated);
  }


  async listByRequest(repairRequestId: number) {
    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task
       WHERE repair_request_id = ?
       ORDER BY task_no ASC`,
      [repairRequestId],
    );
    return rows.map(this.toObj);
  }

  async myTasks(technicianUserId: string, status?: RepairTaskStatus) {   // <- ใช้ enum เป็นตัวกรองได้
    const where = status ? `WHERE technician_id = ? AND task_status = ?` : `WHERE technician_id = ?`;
    const params = status ? [technicianUserId, status] : [technicianUserId];

    const rows = await this.db.queryRows<TaskRow>(
      `SELECT task_no, repair_request_id, technician_id, task_status, start_date, end_date
       FROM Repair_Task
       ${where}
       ORDER BY task_status ASC, task_no ASC`,
      params,
    );
    return rows.map(this.toObj);
  }
}
