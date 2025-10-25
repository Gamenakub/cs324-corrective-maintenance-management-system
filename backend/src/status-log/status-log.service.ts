import { Injectable } from '@nestjs/common';
import { StatusLogRepository, StatusLogRow } from './status-log.repository';
import { StatusLogResponseDto } from './dto/status-log-response.dto';

@Injectable()
export class StatusLogService {
  constructor(private readonly repo: StatusLogRepository) {}

  private toResponse(row: StatusLogRow): StatusLogResponseDto {
    return {
      logNo: row.log_no,
      taskNo: row.task_no,
      status: row.status,
      datetime: row.datetime,
      note: row.note,
    };
  }

  async list(): Promise<StatusLogResponseDto[]> {
    const items = await this.repo.findAll();
    return items.map((r) => this.toResponse(r));
  }

  async listByTask(taskNo: number): Promise<StatusLogResponseDto[]> {
    const items = await this.repo.findByTask(taskNo);
    return items.map((r) => this.toResponse(r));
  }

  async listByRequestId(requestId: number): Promise<StatusLogResponseDto[]> {
    const items = await this.repo.findByRequestId(requestId);
    return items.map((r) => this.toResponse(r));
  }
}
