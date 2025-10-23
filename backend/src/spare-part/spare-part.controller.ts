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
    @Query('q') query?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('pageSize', new DefaultValuePipe(20), ParseIntPipe) pageSize?: number,
  ): Promise<SparePartResponseDto[]> {
    return this.service.list(query, page!, pageSize!);
  }

  @Get(':part_id')
  async get(@Param('part_id', ParseIntPipe) partId: number): Promise<SparePartResponseDto> {
    return this.service.get(partId);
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
