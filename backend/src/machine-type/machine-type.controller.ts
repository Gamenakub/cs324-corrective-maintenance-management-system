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

@Controller('machine-type') //localhost:3001/machine-types/
export class MachineTypeController {
  constructor(private readonly service: MachineTypeService) {}

  @Get()
  async list(@Param('q') q?: string) {
    return this.service.list(q);
  }

  @Get('detail')
  async get(@Param('machine_type') machineType: string) {
    return this.service.get(machineType);
  }

  @Post()
  async create(@Body() dto: CreateMachineTypeDto) {
    return this.service.create(dto);
  }

  @Patch()
  async update(
    @Query('machine_type') machine_type: string,
    @Body() dto: UpdateMachineTypeDto,
  ) {
    return this.service.update(machine_type, dto);
  }

  @Delete()
  async remove(@Query('machine_type') machine_type: string) {
    return this.service.remove(machine_type);
  }
}
