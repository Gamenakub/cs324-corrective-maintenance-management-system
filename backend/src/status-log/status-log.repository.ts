import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

export type StatusLogRow = {
  log_no: number;
  task_no: number;
  status: string;
  datetime: Date;
  note: string | null;
};

@Injectable()
export class StatusLogRepository {
  constructor(private readonly db: DbService) {}

  async findAll(): Promise<StatusLogRow[]> {
    return this.db.queryRows<StatusLogRow>(
      `SELECT log_no, task_no, status, datetime, note
       FROM status_log
       ORDER BY datetime DESC`
    );
  }

  async findByTask(taskNo: number): Promise<StatusLogRow[]> {
    return this.db.queryRows<StatusLogRow>(
      `SELECT log_no, task_no, status, datetime, note
       FROM status_log
       WHERE task_no = ?
       ORDER BY datetime DESC`,
      [taskNo],
    );
  }
}
