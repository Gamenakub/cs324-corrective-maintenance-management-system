import { Module } from '@nestjs/common';
import { SparePartService } from './spare-part.service';
import { SparePartController } from './spare-part.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [SparePartController],
  providers: [SparePartService, PrismaService],
  exports: [SparePartService],
})
export class SparePartModule {}
