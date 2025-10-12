import { Module } from '@nestjs/common';
import { MachineTypeService } from './machine-type.service';
import { MachineTypeController } from './machine-type.controller';
import { DbModule } from '../db/db.module';
import { MachineTypeRepository } from './machine-type.repository';

@Module({
  imports: [DbModule],
  controllers: [MachineTypeController],
  providers: [MachineTypeService, MachineTypeRepository],
  exports: [MachineTypeService],
})
export class MachineTypeModule {}
