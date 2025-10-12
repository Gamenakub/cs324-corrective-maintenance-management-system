import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { SparePartRepository, SparePartRow } from './spare-part.repository';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';

// รูปแบบข้อมูลที่ฝั่ง controller/response ใช้
type SparePart = {
  partId: string;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
};

@Injectable()
export class SparePartService {
  constructor(private readonly repo: SparePartRepository) {}

  // แปลงจาก row DB เป็น obj สำหรับคืนค่าให้ controller
  private toObj(p: SparePartRow): SparePart {
    return {
      partId: p.part_id,
      partName: p.part_name,
      unit: p.unit,
      quantity: p.quantity,
      available: p.available,
    };
  }

  // list + pagination + ค้นหาชื่อ
  async list(query?: string, page = 1, pageSize = 20) {
    const items = await this.repo.findMany(query, page, pageSize);
    const total = await this.repo.count(query);
    return {
      page,
      pageSize,
      total,
      items: items.map((r) => this.toObj(r)),
    };
  }

  // ดึงอะไหล่เดียว
  async get(partId: string): Promise<SparePart> {
    const row = await this.repo.findById(partId);
    if (!row) throw new NotFoundException('Spare part not found');
    return this.toObj(row);
  }

  // สร้างอะไหล่ใหม่
  async create(dto: CreateSparePartDto): Promise<SparePart> {
    try {
      await this.repo.insert({
        part_id: dto.partId,
        part_name: dto.partName,
        unit: dto.unit,
        quantity: dto.quantity,
        available: dto.available,
      });
      return this.get(dto.partId);
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Spare part already exists');
      }
      throw e;
    }
  }

  // อัปเดตเฉพาะฟิลด์ที่ส่งมา
  async update(partId: string, dto: UpdateSparePartDto): Promise<SparePart> {
    const exists = await this.repo.findById(partId);
    if (!exists) throw new NotFoundException('Spare part not found');

    try {
      await this.repo.updateFields(partId, {
        part_name: dto.partName,
        unit: dto.unit,
        quantity: dto.quantity,
        available: dto.available,
      });
    } catch (e: any) {
      if (e?.errno === 1062) {
        throw new ConflictException('Duplicate spare part');
      }
      throw e;
    }
    return this.get(partId);
  }

  // ลบอะไหล่ แล้วคืนค่าข้อมูลก่อนลบ
  async remove(partId: string): Promise<SparePart> {
    const prev = await this.repo.findById(partId);
    if (!prev) throw new NotFoundException('Spare part not found');

    await this.repo.deleteById(partId);
    return this.toObj(prev);
  }
}
