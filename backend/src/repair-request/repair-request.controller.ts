import { Body, Controller, Get, Post, Patch, ParseIntPipe, Param, Query  } from '@nestjs/common';
import { RequestService } from './repair-request.service';
import {
  CreateRepairRequestsDto,
} from './dto/create-repair-request.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { RepairRequestResponseDto } from './dto/repair-request-response.dto';

@Controller('repair-request')
export class RequestController {
  constructor(private readonly service: RequestService) {}

  @Roles(Role.ProductionManager)
  @Post()
  async createMany(
    @Body() dto: CreateRepairRequestsDto,
  ): Promise<RepairRequestResponseDto[]> {
    return this.service.createRepairRequest(dto);
  }

  @Get(':id')
  async getDetail(@Param('id') id: string) {
    return this.service.getDetail(Number(id));
  }

  @Get()
  async list(
    @Query('status') status?: string,
    // @Query('machine_id') machineId?: string,
    // @Query('requested_by') requestedBy?: string,
  ): Promise<RepairRequestResponseDto[]> {
    return this.service.list(status?);
  }

  @Roles(Role.MaintenanceManager)
  @Patch('complete/:repairRequestId')
  async complete(@Param('repairRequestId') id: string) {
    return this.service.completeRequest(Number(id));
  }

  @Roles(Role.MaintenanceManager)
  @Patch('accept-request/:repairRequestId')
  async acceptRequest(@Param('repairRequestId') id: string) {
    return this.service.acceptRequest(Number(id));
  }

    @Roles(Role.MaintenanceManager)
  @Patch('dispatch/:repairRequestId')
  async dispatchRequest(@Param('repairRequestId') id: string) {
    return this.service.dispatchRequest(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('accept-result/:repairRequestId')
  async acceptResult(@Param('repairRequestId') id: string) {
    return this.service.acceptResult(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('reject-result/:repairRequestId')
  async rejectResult(@Param('repairRequestId') id: string) {
    return this.service.rejectResult(Number(id));
  }

  @Roles(Role.MaintenanceManager)
  @Get('machine-request')
  async getMachineRequestsByRequestId(@Param('requestId', ParseIntPipe) requestId: number,) {
    return this.service.getMachineReqByReqId(requestId);
  }
}

