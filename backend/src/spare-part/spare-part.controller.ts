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

  @Get('detail')
  async get(@Query('part_id', ParseIntPipe) partId: number): Promise<SparePartResponseDto> {
    return this.service.get(partId);
  }

  @Post()
  async create(@Body() dto: CreateSparePartDto) {
    return this.service.create(dto);
  }

  @Patch()
  async update(
    @Query('part_id', ParseIntPipe) partId: number,
    @Body() dto: UpdateSparePartDto,
  ) {
    return this.service.update(partId, dto);
  }

  @Delete()
  async remove(@Query('part_id', ParseIntPipe) partId: number) {
    return this.service.remove(partId);
  }
}
