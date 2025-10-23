import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { MachineRepository, MachineRow } from './machine.reposity';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { MachineResponseDto } from './dto/machine-response.dto';

@Injectable()
export class MachineService {
  constructor(private readonly repo: MachineRepository) {}

  private toResponse(m: MachineRow): MachineResponseDto {
    return {
      serialNo: m.serial_no,
      machineName: m.machine_name,
      machineType: m.machine_type,
      description: m.description,
      machineStatus: m.machine_status,
      repairStatus: m.repair_status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20) {
    const items = await this.repo.findMany(query, page, pageSize);
    // const total = await this.repo.count(query);
    return items.map((r) => this.toResponse(r))
      // page,
      // pageSize,
      // total,
  }

  private async getAny(serialNo: string): Promise<MachineResponseDto> {
    const m = await this.repo.findAnyBySerial(serialNo);
    if (!m) throw new NotFoundException('Machine not found');
    return this.toResponse(m);
  }

  async get(serialNo: string): Promise<MachineResponseDto> {
    const m = await this.repo.findActiveBySerial(serialNo);
    if (!m) throw new NotFoundException('Machine not found');
    return this.toResponse(m);
  }

  async create(dto: CreateMachineDto): Promise<MachineResponseDto> {
    try {
      await this.repo.insert(dto);
      return this.get(dto.serialNo);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Machine with this serialNo already exists');
      }
      throw e;
    }
  }

  async update(serialNo: string, dto: UpdateMachineDto): Promise<MachineResponseDto> {
    const exists = await this.repo.existsBySerial(serialNo);
    if (!exists) throw new NotFoundException('Machine not found');
    try {
      await this.repo.updateFields(serialNo, dto as any);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Duplicate machine data');
      }
      throw e;
    }
    return this.getAny(serialNo);
  }

  async remove(serialNo: string): Promise<MachineResponseDto> {
    const exists = await this.repo.existsBySerial(serialNo);
    if (!exists) throw new NotFoundException('Machine not found');
    await this.repo.softDelete(serialNo);
    return this.getAny(serialNo);
  }
}
