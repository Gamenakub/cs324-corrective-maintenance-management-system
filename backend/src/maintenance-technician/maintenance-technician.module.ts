import { Module } from '@nestjs/common';
import { MaintenanceTechnicianController } from './maintenance-technician.controller';
import { MaintenanceTechnicianService } from './maintenance-technician.service';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [MaintenanceTechnicianController],
  providers: [MaintenanceTechnicianService],
  exports: [MaintenanceTechnicianService]
})
export class MaintenanceTechnicianModule {}
