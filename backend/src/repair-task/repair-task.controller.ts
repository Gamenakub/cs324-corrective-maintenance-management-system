import {
  Controller,
  Post,
  Body,
  Patch,
  Get,
  Query,
  Request,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { RepairTaskService } from './repair-task.service';
import { CreateRepairTasksDto } from './dto/create-repair-task.dto';
import { UpdateRepairTaskDto } from './dto/update-repair-task.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { RepairTaskStatus } from './enums/repair-task-status.enum';
import { SubmitTaskDto } from './dto/submit-task.dto';
import { RepairTaskResponseDto } from './dto/repair-task-response.dto';
import { CompleteTaskDto } from './dto/repair-task-complete.dto';

@Controller('repair-task')
export class RepairTaskController {
  constructor(private readonly service: RepairTaskService) { }

  @Roles(Role.MaintenanceManager)
  @Post('assign')
  assign(@Body() dto: CreateRepairTasksDto, @Request() req) {
    const managerUserId = req.user['id'];
    return this.service.assign(dto, managerUserId);
  }

  @Roles(Role.MaintenanceTech)
  @Patch(':taskNo/accept')
  accept(@Param('taskNo', ParseIntPipe) taskNo: number, @Request() req) {
    const technicianUserId = req.user['id'];
    return this.service.acceptTask(taskNo, technicianUserId);
  }

@Roles(Role.MaintenanceTech)
@Patch(':taskNo/complete')
complete(@Body() dto: CompleteTaskDto, @Param('taskNo', ParseIntPipe) taskNo: number, @Request() req) {
  const technicianUserId = req.user['id'];
  console.log(dto.remark)
  return this.service.completeTask(taskNo, technicianUserId, dto.remark);
}

  // @Roles(Role.MaintenanceTech)
  // @Patch('status')
  // updateStatus(@Body() dto: UpdateRepairTaskDto, @Request() req) {
  //   const actorUserId = req.user['id'];
  //   return this.service.updateStatus(dto, actorUserId);
  // }

  @Roles(Role.MaintenanceManager, Role.ProductionManager)
  @Get('')
  listByRequest(@Query('requestId') requestId: string) {
    return this.service.listByRequest(Number(requestId));
  }

  @Roles(Role.MaintenanceTech)
  @Get('my-task')
  myTasks(@Request() req): Promise<RepairTaskResponseDto[]> {
    const technicianUserId = req.user['id'];
    return this.service.myTasks(technicianUserId);
  }

  @Get(':taskNo')
  getDetail(
    @Param('taskNo', ParseIntPipe) taskNo: number,
  ): Promise<RepairTaskResponseDto> {
    return this.service.getDetail(taskNo);
  }
}