import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { MachineRepository, MachineRow } from './machine.repository';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { MachineResponseDto } from './dto/machine-response.dto';
import { MachineRepairStatus } from './enums/machine-status.enum';

@Injectable()
export class MachineService {
  constructor(private readonly repo: MachineRepository) {}

  private toResponse(m: MachineRow): MachineResponseDto {
    return {
      machineId: m.machine_id,
      serialNo: m.serial_no,
      machineName: m.machine_name,
      machineTypeId: m.machine_type_id,
      machineType: m.machine_type,
      description: m.description,
      machineStatus: m.machine_status,
      repairStatus: m.repair_status,
    };
  }

  async list(query?: string, page = 1, pageSize = 20): Promise<MachineResponseDto[]> {
    const items = await this.repo.findMany(query, page, pageSize);
    return items.map((r) => this.toResponse(r));
  }

  private async getAny(machineId: number): Promise<MachineResponseDto> {
    const m = await this.repo.findById(machineId);
    if (!m) throw new NotFoundException('Machine not found');
    return this.toResponse(m);
  }

  async get(machineId: number): Promise<MachineResponseDto> {
    const m = await this.repo.findActiveById(machineId);
    if (!m) throw new NotFoundException('Machine not found');
    return this.toResponse(m);
  }

  async create(dto: CreateMachineDto): Promise<MachineResponseDto> {
    try {
      const result = await this.repo.insert(dto);
      const insertedId = (result as any).insertId;
      return this.get(insertedId);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Machine with this serialNo already exists');
      }
      throw e;
    }
  }

  async update(machineId: number, dto: UpdateMachineDto): Promise<MachineResponseDto> {
    const exists = await this.repo.existsById(machineId);
    if (!exists) throw new NotFoundException('Machine not found');
    try {
      await this.repo.updateFields(machineId, dto as any);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Duplicate machine data');
      }
      throw e;
    }
    return this.getAny(machineId);
  }

  async remove(machineId: number) {
    const machine = await this.repo.findById(machineId);
    if (!machine) { 
      throw new NotFoundException('Machine not found');
    }
  if (machine.repair_status === MachineRepairStatus.REPAIRING) {
    throw new BadRequestException('ไม่สามารถปิดการใช้งานเครื่องจักรที่กำลังซ่อมอยู่ได้');
  }
    await this.repo.softDelete(machineId);
    return { message: 'ปิดการใช้งานเครื่องจักรเรียบร้อยแล้ว' };
  }
}
