import { Body, Controller, Get, Post, Patch, Query } from '@nestjs/common';
import { RequestService } from './request.service';
import {
  CreateMaintenanceRequestsDto,
  CreateMaintenanceRequestsResponseDto,
} from './dto/request.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';

@Controller('maintenance-request')
export class RequestController {
  constructor(private readonly service: RequestService) {}

  @Roles(Role.ProductionManager)
  @Post()
  async createMany(
    @Body() dto: CreateMaintenanceRequestsDto,
  ): Promise<CreateMaintenanceRequestsResponseDto> {
    return this.service.createMany(dto);
  }

  @Get()
  async list(
    @Query('status') status?: string,
    @Query('machine_id') machineId?: string,
    @Query('requested_by') requestedBy?: string,
  ) {
    return this.service.list({ status, machineId, requestedBy });
  }

  @Roles(Role.MaintenanceManager)
  @Patch('complete')
  async complete(@Query('repairRequestId') id: string) {
    return this.service.completeRequest(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('accept-result')
  async acceptResult(@Query('repairRequestId') id: string) {
    return this.service.acceptResult(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('rework')
  async rework(@Query('repairRequestId') id: string) {
    return this.service.reworkRequest(Number(id));
  }
}
