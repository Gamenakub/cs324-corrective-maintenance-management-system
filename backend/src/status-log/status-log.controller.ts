import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { StatusLogService } from './status-log.service';

@Controller('status-log')
export class StatusLogController {
  constructor(private readonly service: StatusLogService) {}

  @Get()
  getAll() {
    return this.service.list();
  }

  @Get('task/:taskNo')
  getByTask(@Param('taskNo', ParseIntPipe) taskNo: number) {
    return this.service.listByTask(taskNo);
  }
}
