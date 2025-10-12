import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { MaintenanceTechnicianRepository, UserRow } from './maintenance-technician.repository';
import { CreateTechnicianDto } from './dto/create-technician.dto';
import { UpdateTechnicianDto } from './dto/update-technician.dto';
import * as bcrypt from 'bcrypt';

// ฟีลด์ที่จะคืนค่ากลับไปให้ Controller
type Technician = {
  userId: string;
  name: string;
  role: 'MT';
  signaturePath: string | null;
  status: 'active' | 'inactive';
};

@Injectable()
export class MaintenanceTechnicianService {
  constructor(private readonly repo: MaintenanceTechnicianRepository) {}

  // แปลงจาก row เป็น object
  private toObj(u: UserRow): Technician {
    return {
      userId: u.user_id,
      name: u.name,
      role: 'MT',
      signaturePath: u.sign_path,
      status: u.status,
    };
  }

  // list
  async list(q?: string, page = 1, pageSize = 20) {
    const items = await this.repo.findMany(q, page, pageSize);
    const total = await this.repo.count(q);
    return {
      page,
      pageSize,
      total,
      items: items.map((r) => this.toObj(r)),
    };
  }

  // ดึง technician ที่ active
  async get(userId: string): Promise<Technician> {
    const u = await this.repo.findActiveById(userId);
    if (!u) throw new NotFoundException('Technician not found');
    return this.toObj(u);
  }

  // สร้าง technician ใหม่
  async create(dto: CreateTechnicianDto): Promise<Technician> {
    const hashed = await bcrypt.hash(dto.password, 10);
    try {
      await this.repo.insertMT(dto.userId, hashed, dto.name, dto.signaturePath ?? null);
      return this.get(dto.userId);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('User ID already exists');
      }
      throw e;
    }
  }

  // อัปเดตข้อมูลของ technician
  async update(userId: string, dto: UpdateTechnicianDto): Promise<Technician> {
    const exists = await this.repo.existsMT(userId);
    if (!exists) throw new NotFoundException('Technician not found');

    const updateFields: { name?: string; signaturePath?: string | null; password?: string; forceRoleMT?: boolean } = { forceRoleMT: true };
    if (dto.name !== undefined) updateFields.name = dto.name;
    if (dto.signaturePath !== undefined) updateFields.signaturePath = dto.signaturePath;
    if (dto.password) updateFields.password = await bcrypt.hash(dto.password, 10);

    try {
      await this.repo.updateFieldsMT(userId, updateFields);
    } catch (e: any) {
      if (e?.errno === 1062 || e?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Duplicate key');
      }
      throw e;
    }

    const row = await this.repo.findAnyById(userId);
    if (!row) throw new NotFoundException('Technician not found');
    return this.toObj(row);
  }

  // ลบแบบ soft delete
  async remove(userId: string): Promise<Technician> {
    const exists = await this.repo.existsMT(userId);
    if (!exists) throw new NotFoundException('Technician not found');

    await this.repo.softDelete(userId);

    const row = await this.repo.findAnyById(userId);
    if (!row) throw new NotFoundException('Technician not found');
    return this.toObj(row);
  }
}
