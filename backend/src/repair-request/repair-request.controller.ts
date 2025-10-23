import { Body, Controller, Get, Post, Patch, Query, ParseIntPipe  } from '@nestjs/common';
import { RequestService } from './repair-request.service';
import {
  CreateRepairRequestsDto,
} from './dto/create-repair-request.dto';
import { Roles } from '../auth/decorators/role.decorator';
import { Role } from '../auth/enums/roles.enum';
import { RepairRequestResponseDto } from './dto/repair-request-response.dto';

@Controller('maintenance-request')
export class RequestController {
  constructor(private readonly service: RequestService) {}

  @Roles(Role.ProductionManager)
  @Post()
  async createMany(
    @Body() dto: CreateRepairRequestsDto,
  ): Promise<RepairRequestResponseDto[]> {
    return this.service.createMany(dto);
  }

  // @Get(':id')
  // async getDetail(@Param('id') id: string) {
  //   return this.service.getDetail(Number(id));
  // }

  @Get()
  async list(
    @Query('status') status?: string,
    @Query('machine_id') machineId?: string,
    @Query('requested_by') requestedBy?: string,
  ): Promise<RepairRequestResponseDto[]> {
    return this.service.list({ status, machineId, requestedBy });
  }

  @Roles(Role.MaintenanceManager)
  @Patch('complete')
  async complete(@Query('repairRequestId') id: string) {
    return this.service.completeRequest(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('accept-request')
  async acceptRequest(@Query('repairRequestId') id: string) {
    return this.service.acceptRequest(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('accept-result')
  async acceptResult(@Query('repairRequestId') id: string) {
    return this.service.acceptResult(Number(id));
  }

  @Roles(Role.ProductionManager)
  @Patch('reject-result')
  async rejectResult(@Query('repairRequestId') id: string) {
    return this.service.rejectResult(Number(id));
  }

  @Roles(Role.MaintenanceManager)
  @Get('machine-request')
  async getMachineRequestsByRequestId(@Query('requestId', ParseIntPipe) requestId: number,) {
    return this.service.getMachineReqByReqId(requestId);
  }
}
function Param(arg0: string): (target: RequestController, propertyKey: "getDetail", parameterIndex: 0) => void {
  throw new Error('Function not implemented.');
}

