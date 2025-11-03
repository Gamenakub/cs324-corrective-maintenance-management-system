import {
  Controller,
  Get,
  Patch,
  Param,
  Request,
  ParseIntPipe,
  Body,
} from '@nestjs/common';
import { PurchaseRequestService } from './purchase-request.service';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { DecidePurchaseRequestDto } from './dto/decide-purchase-request.dto';
import { ReceivePurchaseRequestDto } from './dto/recieved-purchase-request.dto';

@Controller('purchase-request')
export class PurchaseRequestController {
  constructor(private readonly service: PurchaseRequestService) { }

  @Get()
  getAll() {
    return this.service.list();
  }

  @Roles(Role.MaintenanceManager)
  @Patch(':id/approve')
  approve(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.approve(id, req.user['id']);
  }

  @Roles(Role.MaintenanceManager)
  @Patch(':id/reject')
  reject(@Body() dto: DecidePurchaseRequestDto, @Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.reject(id, dto, req.user['id']);
  }

  @Roles(Role.Storage)
  @Patch(':id/mark-ordered')
  markOrdered(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.service.markOrdered(id, req.user['id']);
  }

  @Roles(Role.Storage)
  @Patch(':id/receive')
  receive(@Param('id', ParseIntPipe) id: number) {
    return this.service.receive(id);
  }

  @Roles(Role.ProductionManager)
  @Patch(':id/comment')
  addComment(@Param('id', ParseIntPipe) id: number, @Body('comment') comment: string,) {
    return this.service.addComment(id, comment);
  }


  @Roles(Role.MaintenanceManager)
  @Get('task/:taskNo')
  listByTask(@Param('taskNo', ParseIntPipe) taskNo: number) {
    return this.service.listByTask(taskNo);
  }

  @Get('my-purchase-request')
  getMyRequest(@Request() req) {
    return this.service.myRequest(req.user['id']);
  }

  @Get(':id')
  getDetail(@Param('id', ParseIntPipe) id: number) {
    return this.service.getDetail(id);
  }
}
