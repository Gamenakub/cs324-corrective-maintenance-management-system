import { Controller, Post, Body, Get, Query, Patch, Req, Param } from '@nestjs/common';
import { SparePartRequestService } from './spare-part-request.service';
import { CreateSparePartRequestDto, DecideSparePartRequestDto } from './dto/create-spare-part-request.dto';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { Request } from 'express';

@Controller('spare-part-request')
export class SparePartRequestController {
  constructor(private readonly service: SparePartRequestService) {}

  @Roles(Role.MaintenanceTech)
  @Post()
  create(@Body() dto: CreateSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.create(dto, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('approve')
  approve(@Body() dto: DecideSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.approve(dto, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('reject')
  reject(@Body() dto: DecideSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.reject(dto, userId);
  }

  @Get('by-task')
  listByTask(@Query('task_no') task_no: string) {
    return this.service.listByTask(Number(task_no));
  }

  @Get(':sparePartRequestId')
  get(@Param('sparePartRequestId') sparePartRequestId: string) {
    return this.service.getDetail(Number(sparePartRequestId));
  }

  @Roles(Role.MaintenanceTech)
  @Patch('receive')
  receive(@Body() sparePartRequestId: number, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.receive(sparePartRequestId, userId);
  }
}
