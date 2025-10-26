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
} from '@nestjs/common';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { MachineService } from './machine.service';
import { MachineResponseDto } from './dto/machine-response.dto';

@Controller('machine')
export class MachineController {
  constructor(private readonly service: MachineService) {}

  @Get()
  async getAllMachine(
    @Query('status') status?: string,
    // @Query('q') q?: string,
    // @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    // @Query('pageSize', new DefaultValuePipe(20), ParseIntPipe) pageSize?: number,
  ): Promise<MachineResponseDto[]> {
    return this.service.getAllMachine(status);
  }

  @Get(':machineId')
  async get(@Param('machineId') machineId: number): Promise<MachineResponseDto> {
    return this.service.get(machineId);
  }

  @Post()
  async create(@Body() dto: CreateMachineDto): Promise<MachineResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':machineId')
  async update(
    @Param('machineId') machineId: number,
    @Body() dto: UpdateMachineDto,
  ): Promise<MachineResponseDto> {
    return this.service.update(machineId, dto);
  }

  @Patch(':machineId/deactive')
  async remove(@Param('machineId') machineId: number){
    return this.service.remove(machineId);
  }
}
