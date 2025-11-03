import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Patch,
  Req,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { SparePartRequestService } from './spare-part-request.service';
import {
  CreateSparePartRequestDto,
  DecideSparePartRequestDto,
} from './dto/create-spare-part-request.dto';
import { ReceiveSparePartRequestDto } from './dto/receive-spare-part.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { Request } from 'express';

@Controller('spare-part-request')
export class SparePartRequestController {
  constructor(private readonly service: SparePartRequestService) {}

  @Get()
  getAll() {
    return this.service.list();
  }

    @Get('my-spare-part-request')
  mySparePartRequest(@Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.getMySPR(userId);
  }
  
  @Get(':sparePartRequestId')
  getDetail(@Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number) {
    return this.service.getDetail(sparePartRequestId);
  }

  @Roles(Role.MaintenanceTech)
  @Post()
  create(@Body() dto: CreateSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.create(dto, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch(':sparePartRequestId/approve')
  approve(
    @Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;
    return this.service.approve(sparePartRequestId, userId);
  }

  @Roles(Role.Storage)
  @Patch(':sparePartRequestId/operate')
  operate(
    @Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;
    return this.service.operate(sparePartRequestId, userId);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('reject')
  reject(@Body() dto: DecideSparePartRequestDto, @Req() req: Request) {
    const userId = (req.user as any).id;
    return this.service.reject(dto, userId);
  }

  // @Get('by-task')
  // listByTask(@Query('task_no') task_no: string) {
  //   return this.service.listByTask(Number(task_no));
  // }

  @Get(':sparePartRequestId')
  get(@Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number) {
    return this.service.getDetail(sparePartRequestId);
  }

  @Roles(Role.Storage)
  @Patch(':sparePartRequestId/marked')
  async markReady(
    @Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;
    return this.service.markInProgress(sparePartRequestId, userId);
  }

  @Roles(Role.MaintenanceTech)
  @Patch(':sparePartRequestId/receive')
  receive(
    @Param('sparePartRequestId', ParseIntPipe) sparePartRequestId: number,
    @Req() req: Request,
  ) {
    const userId = (req.user as any).id;
    return this.service.receive(sparePartRequestId, userId);
  }
}
