import { Module } from '@nestjs/common';
import { MachineTypeService } from './machine-type.service';
import { MachineTypeController } from './machine-type.controller';
import { DbModule } from '../db/db.module';
import { MachineRepository } from 'src/machine/machine.reposity';

@Module({
  imports: [DbModule],
  controllers: [MachineTypeController],
  providers: [MachineTypeService, MachineRepository],
  exports: [MachineTypeService],
})
export class MachineTypeModule {}
