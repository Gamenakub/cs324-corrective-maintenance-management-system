import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { MachineTypeRepository } from './machine-type.repository';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { MachineTypeResponseDto } from './dto/machine-type-response.dto';
import { withTx } from 'src/db/tx';
import { DbService } from 'src/db/db.service';
import { SparePartResponseDto } from 'src/spare-part/dto/spare-part-response.dto';

@Injectable()
export class MachineTypeService {
  constructor(
    private readonly repo: MachineTypeRepository,
    private readonly db: DbService,
  ) {}

  private toPartObj = (r: any): SparePartResponseDto => ({
    partId: r.part_id ?? r.partId ?? null,
    partName: r.part_name ?? r.partName ?? null,
    unit: r.unit ?? null,
    quantity: Number(r.quantity ?? 0),
    available: Number(r.available ?? 0),
  });

  private toObj = (r: any): MachineTypeResponseDto => {
    const parts = Array.isArray(r.parts)
      ? r.parts.map(this.toPartObj)
      : r.parts
      ? [this.toPartObj(r.parts)]
      : [];

    return {
      machineType: r.machine_type ?? r.machineType ?? null,
      description: r.description ?? r.machine_type_desc ?? null,
      parts,
    };
  };

  async list(q?: string): Promise<MachineTypeResponseDto[]> {
    const rows = await this.repo.findMany(q);
    return rows.map((r) => this.toObj(r))
  }

  async getDetail(machineType: string): Promise<MachineTypeResponseDto> {
    const rows = await this.repo.findByType(machineType);
    if (!rows || rows.length === 0) {
      throw new NotFoundException('Machine type not found');
    }

    const base = rows[0];
    const parts = rows
      .filter((r) => r.part_id)
      .map((r) => this.toPartObj(r));

    return this.toObj({
      ...base,
      parts,
    });
  }

async create(dto: CreateMachineTypeDto): Promise<MachineTypeResponseDto> {
  try {
    await withTx(this.db, async (conn) => {
      // insert type
      await this.repo.insertMachineTypeTx(conn, dto);

      // insert part list
      if (dto.partIds?.length) {
        await this.repo.insertMachinePartsByTypeTx(conn, dto.machineType, dto.partIds);
      }
    });

    return this.getDetail(dto.machineType);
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

  await withTx(this.db, async (conn) => {
    // อัปเดต Machine_Type
    await this.repo.updateMachineTypeTx(conn, machineType, dto);

    const newType = dto.machineType ?? machineType;

    // ลบ part เก่าแล้วเพิ่มใหม่
    if (dto.partIds) {
      await this.repo.deleteMachinePartsByTypeTx(conn, newType);
      await this.repo.insertMachinePartsByTypeTx(conn, newType, dto.partIds);
    }
  });

  return this.getDetail(dto.machineType ?? machineType);
}
}
