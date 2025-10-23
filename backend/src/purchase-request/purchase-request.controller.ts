import { Controller, Get, Post, Body, Query, Request, ParseIntPipe } from '@nestjs/common';
import { PurchaseRequestService } from './purchase-request.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';

@Controller('purchase-request')
export class PurchaseRequestController {
  constructor(private readonly service: PurchaseRequestService) {}

  @Roles(Role.MaintenanceManager)
  @Post('approve')
  approve(@Body() dto: DecidePurchaseRequestDto, @Request() req) {
    return this.service.approve(dto, req.user['id']);
  }

  @Roles(Role.MaintenanceManager)
  @Post('reject')
  reject(@Body() dto: DecidePurchaseRequestDto, @Request() req) {
    return this.service.reject(dto, req.user['id']);
  }

  @Roles(Role.Storage)
  @Post('mark-ordered')
  markOrdered(@Body() dto: MarkOrderedDto, @Request() req) {
    return this.service.markOrdered(dto, req.user['id']);
  }

  @Roles(Role.Storage)
  @Post('receive')
  receive(@Body() dto: ReceivePurchaseRequestDto, @Request() req) {
    return this.service.receive(dto, req.user['id']);
  }

  @Roles(Role.MaintenanceManager)
  @Get('list-by-task')
  listByTask(@Query('task_no', ParseIntPipe) taskNo: number) {
    return this.service.listByTask(taskNo);
  }

  @Roles(Role.MaintenanceManager)
  @Get('detail')
  getDetail(@Query('id', ParseIntPipe) id: number) {
    return this.service.getDetail(id);
  }
}
