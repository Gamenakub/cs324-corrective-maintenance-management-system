import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { SparePartRepository, SparePartRow } from './spare-part.repository';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { SparePartResponseDto } from './dto/spare-part-response.dto';

@Injectable()
export class SparePartService {
  constructor(private readonly repo: SparePartRepository) {}

  private toResponse(p: SparePartRow): SparePartResponseDto {
    return {
      partId: p.part_id,
      partName: p.part_name,
      unit: p.unit,
      quantity: p.quantity,
      available: p.available,
    };
  }

  async list(query?: string, page = 1, pageSize = 20): Promise<SparePartResponseDto[]> {
    const items = await this.repo.findMany(query, page, pageSize);
    return items.map((r) => this.toResponse(r));
  }

  async get(partId: number): Promise<SparePartResponseDto> {
    const row = await this.repo.findById(partId);
    if (!row) throw new NotFoundException('Spare part not found');
    return this.toResponse(row);
  }

  async create(dto: CreateSparePartDto): Promise<SparePartResponseDto> {
    await this.repo.insert({
      part_name: dto.partName,
      unit: dto.unit,
      quantity: dto.quantity,
      available: dto.available,
    });
    // หา record ล่าสุด (ถ้าอยากได้ id ที่เพิ่งสร้าง return จาก insert.exec.insertId ก็ได้)
    const items = await this.repo.findMany(undefined, 1, 1);
    return this.toResponse(items[0]);
  }

  async update(partId: number, dto: UpdateSparePartDto): Promise<SparePartResponseDto> {
    const exists = await this.repo.findById(partId);
    if (!exists) throw new NotFoundException('Spare part not found');

    await this.repo.updateFields(partId, {
      part_name: dto.partName,
      unit: dto.unit,
      quantity: dto.quantity,
      available: dto.available,
    });
    return this.get(partId);
  }

  async remove(partId: number): Promise<SparePartResponseDto> {
    const prev = await this.repo.findById(partId);
    if (!prev) throw new NotFoundException('Spare part not found');

    await this.repo.deleteById(partId);
    return this.toResponse(prev);
  }
}
