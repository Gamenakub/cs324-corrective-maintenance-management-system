import { Module } from '@nestjs/common';
import { MaintenanceTechnicianController } from './maintenance-technician.controller';
import { MaintenanceTechnicianService } from './maintenance-technician.service';
import { DbModule } from '../db/db.module';
import { MaintenanceTechnicianRepository } from './maintenance-technician.repository';

@Module({
  imports: [DbModule],
  controllers: [MaintenanceTechnicianController],
  providers: [MaintenanceTechnicianService, MaintenanceTechnicianRepository],
  exports: [MaintenanceTechnicianService]
})
export class MaintenanceTechnicianModule {}
