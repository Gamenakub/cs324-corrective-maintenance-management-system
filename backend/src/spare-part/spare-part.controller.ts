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
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { SparePartService } from './spare-part.service';
import { SparePartResponseDto } from './dto/spare-part-response.dto';

@Controller('spare-part')
export class SparePartController {
  constructor(private readonly service: SparePartService) {}

  @Get()
  async list(
    @Query('machine_type_id') machineTypeId?: number
  ): Promise<SparePartResponseDto[]> {
    return this.service.list(machineTypeId);
  }

  @Get(':part_id')
  async get(@Param('part_id', ParseIntPipe) partId: number): Promise<SparePartResponseDto> {
    return this.service.get(partId);
  }

  @Get('')
  async getSpareParts(
    @Query('machine_type_id', ParseIntPipe) machineTypeId: number,
  ): Promise<SparePartResponseDto[]> {
    return this.service.getSparePartsByMachineType(machineTypeId);
  }

  @Post()
  async create(@Body() dto: CreateSparePartDto) {
    return this.service.create(dto);
  }

  @Patch(':part_id')
  async update(
    @Param('part_id', ParseIntPipe) partId: number,
    @Body() dto: UpdateSparePartDto,
  ) {
    return this.service.update(partId, dto);
  }

  @Delete(':part_id')
  async remove(@Param('part_id', ParseIntPipe) partId: number) {
    return this.service.remove(partId);
  }
}
