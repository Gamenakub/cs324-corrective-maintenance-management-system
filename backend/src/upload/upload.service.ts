import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UploadService {
  constructor(private prisma: PrismaService) {}

  async saveProfilePath(userId: number, filename: string) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { profilePath: filename },
    });
    return `/uploads/${updated.profilePath}`;
  }

  async saveSignaturePath(userId: number, filename: string) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { signaturePath: filename },
    });
    return `/uploads/${updated.signaturePath}`;
  }
}
