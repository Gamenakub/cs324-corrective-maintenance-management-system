import { Body, Controller, Get, Post, Query } from '@nestjs/common';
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
    @Query('machine_id') machine_id?: string,
    @Query('requested_by') requested_by?: number,
  ) {
    return this.service.list({ status, machine_id, requested_by });
  }
}
