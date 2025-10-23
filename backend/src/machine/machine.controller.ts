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
  async list(
    @Query('q') q?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('pageSize', new DefaultValuePipe(20), ParseIntPipe) pageSize?: number,
  ): Promise<MachineResponseDto[]> {
    return this.service.list();
  }

  @Get(':serialNo')
  async get(@Param('serialNo') serialNo: string): Promise<MachineResponseDto> {
    return this.service.get(serialNo);
  }

  @Post()
  async create(@Body() dto: CreateMachineDto): Promise<MachineResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':serialNo')
  async update(
    @Param('serialNo') serialNo: string,
    @Body() dto: UpdateMachineDto,
  ): Promise<MachineResponseDto> {
    return this.service.update(serialNo, dto);
  }

  @Delete(':serialNo')
  async remove(@Param('serialNo') serialNo: string){
    return this.service.remove(serialNo);
  }
}
