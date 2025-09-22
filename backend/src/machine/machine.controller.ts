import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { MachineService } from './machine.service';

@Controller('machines')
export class MachineController {
  constructor(private readonly service: MachineService) {}

  @Get()
  async list(
    @Query('q') q?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('pageSize', new DefaultValuePipe(20), ParseIntPipe) pageSize?: number,
  ) {
    return this.service.list(q, page!, pageSize!);
  }

  @Get('detail') // localhost:3000/machines/detail?serialNo=N123
  async get(@Query('serialNo') serialNo: string) {
    return this.service.get(serialNo);
  }

  @Post()
  async create(@Body() dto: CreateMachineDto) {
    return this.service.create(dto);
  }

  @Post('update')
  async update(
    @Query('serialNo') serialNo: string,
    @Body() dto: UpdateMachineDto,
  ) {
    return this.service.update(serialNo, dto);
  }

  @Delete()
  async remove(@Query('serialNo') serialNo: string) {
    return this.service.remove(serialNo);
  }
}
