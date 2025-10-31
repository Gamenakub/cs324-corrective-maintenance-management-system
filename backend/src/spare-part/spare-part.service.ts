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

  async list(machineTypeId?: number): Promise<SparePartResponseDto[]> {
    const items = await this.repo.findMany(machineTypeId);
    return items.map((r) => this.toResponse(r));
  }

  async get(partId: number): Promise<SparePartResponseDto> {
    const row = await this.repo.findById(partId);
    if (!row) throw new NotFoundException('Spare part not found');
    return this.toResponse(row);
  }

async create(dto: CreateSparePartDto) {
  const result = await this.repo.insert({
    part_name: dto.partName,
    unit: dto.unit,
    quantity: dto.quantity,
    available: dto.available,
  });

  return {
    partId: result.insertId,
    partName: dto.partName,
    unit: dto.unit,
    quantity: dto.quantity,
    available: dto.available,
  };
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

  async getSparePartsByMachineType(machineTypeId: number): Promise<SparePartResponseDto[]> {
    const rows = await this.repo.findSparePartsByMachineType(machineTypeId);
    return rows.map((r) => this.toResponse(r));
  }
}
