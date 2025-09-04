import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { MachineTypeService } from './machine-type.service';

@Controller('machine-types')
export class MachineTypeController {
  constructor(private readonly service: MachineTypeService) {}

  @Get()
  async list(@Query('q') q?: string) {
    return this.service.list(q);
  }

  @Get(':machine_type')
  async get(@Param('machine_type') machine_type: string) {
    return this.service.get(machine_type);
  }

  @Post()
  async create(@Body() dto: CreateMachineTypeDto) {
    return this.service.create(dto);
  }

  @Patch(':machine_type')
  async update(
    @Param('machine_type') machine_type: string,
    @Body() dto: UpdateMachineTypeDto,
  ) {
    return this.service.update(machine_type, dto);
  }

  @Delete(':machine_type')
  async remove(@Param('machine_type') machine_type: string) {
    return this.service.remove(machine_type);
  }
}
