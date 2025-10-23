import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { MachineTypeService } from './machine-type.service';
import { MachineTypeResponseDto } from './dto/machine-type-response.dto';

@Controller('machine-type')
export class MachineTypeController {
  constructor(private readonly service: MachineTypeService) {}

  @Get()
  async list(@Query('q') q?: string): Promise<MachineTypeResponseDto[]> {
    return this.service.list(q);
  }

  @Get(':machineTypeId')
  async get(@Param('machineTypeId', ParseIntPipe) machineTypeId: number): Promise<MachineTypeResponseDto> {
    return this.service.getDetail(machineTypeId);
  }

  @Post()
  async create(@Body() dto: CreateMachineTypeDto) {
    return this.service.create(dto);
  }

  @Patch(':machineTypeId')
  async update(
    @Param('machineTypeId', ParseIntPipe) machineTypeId: number,
    @Body() dto: UpdateMachineTypeDto,
  ) {
    return this.service.update(machineTypeId, dto);
  }
}
