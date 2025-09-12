import { Controller, Post, Body, Get, Query, Patch, Req } from '@nestjs/common';
import { SparePartRequestService } from './spare-part-request.service';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { Request } from 'express';
@Controller('spare-part-requests')
export class SparePartRequestController {
  constructor(private readonly service: SparePartRequestService) {}

  @Roles(Role.MaintenanceTech)
  @Post()
  create(@Body() dto: CreateSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.service.create(dto, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('approve')
  approve(@Body() dto: DecideSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.service.approve(dto, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('reject')
  reject(@Body() dto: DecideSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.service.reject(dto, userId);
  }

  @Get('by-task')
  listByTask(@Query('task_no') task_no: string) {
    return this.service.listByTask(Number(task_no));
  }

  @Get('detail')
  get(@Query('id') id: string) {
    return this.service.getDetail(Number(id));
  }

  @Roles(Role.MaintenanceTech)
  @Patch('receive')
  receive(@Body() dto: ReceiveSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).user_id;
    return this.service.receive(dto, userId);
  }
}
