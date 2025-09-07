import { Module } from '@nestjs/common';
import { SparePartRequestController } from './spare-part-request.controller';
import { SparePartRequestService } from './spare-part-request.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [SparePartRequestController],
  providers: [SparePartRequestService, PrismaService],
  exports: [SparePartRequestService],
})
export class SparePartRequestModule {}
