import { Module } from '@nestjs/common';
import { MaintenanceTechnicianController } from './maintenance-technician.controller';
import { MaintenanceTechnicianService } from './maintenance-technician.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [MaintenanceTechnicianController],
  providers: [MaintenanceTechnicianService, PrismaService],
})
export class MaintenanceTechnicianModule {}
