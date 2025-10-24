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
    partId: r.part_id ?? null,
    partName: r.part_name ?? null,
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
      machineTypeId: r.machine_type_id ?? null,
      machineType: r.machine_type ?? null,
      description: r.description ?? r.machine_type_desc ?? null,
      parts,
    };
  };

  async list(q?: string): Promise<MachineTypeResponseDto[]> {
    const rows = await this.repo.findMany(q);
    return rows.map((r) => this.toObj(r));
  }

async getDetail(machineTypeId: number): Promise<MachineTypeResponseDto> {
  const rows = await this.repo.findById(machineTypeId);
  if (!rows || rows.length === 0)
    throw new NotFoundException('Machine type not found');

  const base = rows[0];
  const parts = rows
    .filter((r) => r.part_id)
    .map((r) => this.toPartObj(r));

  return {
    machineTypeId: base.machine_type_id,
    machineType: base.machine_type,
    description: base.description ?? base.machine_type_desc ?? null,
    parts, // ✅ already in correct shape
  };
}

  async create(dto: CreateMachineTypeDto): Promise<MachineTypeResponseDto> {
    try {
      let insertedId: number;
      await withTx(this.db, async (conn) => {
        const result = await this.repo.insertMachineTypeTx(conn, dto);
        insertedId = result.insertId;

        // ✅ ใช้ machineTypeId (primary key) ในการเชื่อม part list
        if (dto.partIds?.length) {
          await this.repo.insertMachinePartsByIdTx(conn, insertedId!, dto.partIds);
        }
      });

      return this.getDetail(insertedId!);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Machine type already exists');
      }
      throw e;
    }
  }

  async update(machineTypeId: number, dto: UpdateMachineTypeDto): Promise<MachineTypeResponseDto> {
    const exists = await this.repo.existsById(machineTypeId);
    if (!exists) throw new NotFoundException('Machine type not found');

    await withTx(this.db, async (conn) => {
      await this.repo.updateMachineTypeTx(conn, machineTypeId, dto);

      // ✅ ถ้ามี partIds ใหม่ → ลบของเก่าแล้วเพิ่มใหม่ด้วย machineTypeId
      if (dto.partIds) {
        await this.repo.deleteMachinePartsByIdTx(conn, machineTypeId);
        await this.repo.insertMachinePartsByIdTx(conn, machineTypeId, dto.partIds);
      }
    });

    return this.getDetail(machineTypeId);
  }
}
