import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { MachineTypeRepository, MachineTypeRow } from './machine-type.repository';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { MachineTypeResponseDto } from './dto/machine-type-response.dto';
import { withTx } from 'src/db/tx';
import { DbService } from 'src/db/db.service';

@Injectable()
export class MachineTypeService {
  constructor(
    private readonly repo: MachineTypeRepository,
    private readonly db: DbService,
  ) {}

  private toObj(mt: MachineTypeRow): MachineTypeResponseDto {
    return { machineType: mt.machine_type, description: mt.description };
  }

  async list(q?: string): Promise<MachineTypeResponseDto[]> {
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
    await withTx(this.db, async (conn) => {
      // insert type
      await this.repo.insertMachineTypeTx(conn, dto);

      // insert part list
      if (dto.partIds?.length) {
        await this.repo.insertMachinePartsByTypeTx(conn, dto.machineType, dto.partIds);
      }
    });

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

  return this.get(dto.machineType ?? machineType);
}
}
