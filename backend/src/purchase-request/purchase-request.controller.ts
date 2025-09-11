// src/purchase-request/purchase-request.controller.ts
import { Controller, Get, Post, Body, Query, Request } from '@nestjs/common';
import { PurchaseRequestService } from './purchase-request.service';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { MarkOrderedDto } from './dto/mark-ordered-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';
// ถ้ามี Role guard
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';

@Controller('purchase-requests')
export class PurchaseRequestController {
  constructor(private readonly service: PurchaseRequestService) {}

  @Roles(Role.MaintenanceManager)
  @Post('approve')
  approve(@Body() dto: DecidePurchaseRequestDto, @Request() req) {
    const approverUserId = req.user['user_id'];
    return this.service.approve(dto, approverUserId);
  }

  @Roles(Role.MaintenanceManager)
  @Post('reject')
  reject(@Body() dto: DecidePurchaseRequestDto, @Request() req) {
    const approverUserId = req.user['user_id'];
    return this.service.reject(dto, approverUserId);
  }

  @Roles(Role.Storage)
  @Post('mark-ordered')
  markOrdered(@Body() dto: MarkOrderedDto, @Request() req) {
    const buyerUserId = req.user['user_id'];
    return this.service.markOrdered(dto, buyerUserId);
  }

  @Roles(Role.Storage)
  @Post('receive')
  receive(@Body() dto: ReceivePurchaseRequestDto, @Request() req) {
    const receiverUserId = req.user['user_id'];
    return this.service.receive(dto, receiverUserId);
  }

  @Roles(Role.MaintenanceManager)
  @Get('list-by-task')
  listByTask(@Query('task_no') taskNo: string) {
    return this.service.listByTask(Number(taskNo));
  }

  @Roles(Role.MaintenanceManager)
  @Get('detail')
  getDetail(@Query('id') id: string) {
    return this.service.getDetail(Number(id));
  }
}
