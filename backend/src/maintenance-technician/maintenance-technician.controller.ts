import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreateTechnicianDto } from './dto/create-technician.dto';
import { UpdateTechnicianDto } from './dto/update-technician.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/role.decorator';
import { Role } from 'src/auth/enums/roles.enum';
import { MaintenanceTechnicianService } from './maintenance-technician.service';


@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.MaintenanceManager)
@Controller('maintenance-manager')
export class MaintenanceTechnicianController {
  constructor(
    private readonly service: MaintenanceTechnicianService,
  ) {}

  @Get()
  async list(
    @Query('q') q?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('pageSize', new DefaultValuePipe(20), ParseIntPipe) pageSize?: number,
  ) {
    return this.service.list(q, page!, pageSize!);
  }

  @Get(':id')
  async get(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.get(id);
  }

  @Post()
  async create(
    @Body() dto: CreateTechnicianDto,
  ) {
    return this.service.create(dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTechnicianDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.remove(id);
  }
}
