import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { MachineTypeRepository, MachineTypeRow } from './machine-type.repository';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { MachineTypeResponseDto } from './dto/machine-type-response.dto';

@Injectable()
export class MachineTypeService {
  constructor(private readonly repo: MachineTypeRepository) {}

  private toObj(mt: MachineTypeRow): MachineTypeResponseDto {
    return { machineType: mt.machine_type, description: mt.description };
  }

  async list(q?: string) {
    const rows = await this.repo.findMany(q);
    return rows.map((r) => this.toObj(r))
  }

  async get(machineType: string): Promise<MachineTypeResponseDto> {
    const mt = await this.repo.findByType(machineType);
    if (!mt) {
      throw new NotFoundException('Machine type not found');
    }
    return this.toObj(mt);
  }

  async create(dto: CreateMachineTypeDto): Promise<MachineTypeResponseDto> {
    try {
      await this.repo.insert(dto);
      return this.get(dto.machineType);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
  }

  async update(machineType: string, dto: UpdateMachineTypeDto): Promise<MachineTypeResponseDto> {
    const exists = await this.repo.exists(machineType);
    if (!exists) throw new NotFoundException('Machine type not found');
    try {
      await this.repo.updateFields(machineType, dto);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
    return this.get(dto.machineType ?? machineType);
  }

  async remove(machineType: string): Promise<MachineTypeResponseDto> {
    const exists = await this.repo.exists(machineType);
    if (!exists) {
      throw new NotFoundException('Machine type not found');
    }
    await this.repo.deleteByType(machineType);
    return { machineType, description: null };
  }
}
