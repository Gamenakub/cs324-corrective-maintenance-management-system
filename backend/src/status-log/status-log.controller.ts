import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { StatusLogService } from './status-log.service';

@Controller('status-log')
export class StatusLogController {
  constructor(private readonly service: StatusLogService) {}

  @Get()
  getAll() {
    return this.service.list();
  }

  @Get('')
  getByTask(@Query('taskNo', ParseIntPipe) taskNo: number) {
    return this.service.listByTask(taskNo);
  }

  @Get('')
  getByRequestId(@Query('requestId', ParseIntPipe) requestId: number) {
    return this.service.listByRequestId(requestId);
  }
}
