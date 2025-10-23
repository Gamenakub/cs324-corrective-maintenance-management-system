import { Module } from '@nestjs/common';
import { MachineService } from './machine.service';
import { MachineController } from './machine.controller';
import { DbModule } from '../db/db.module';
import { MachineRepository } from './machine.repository';

@Module({
  imports: [DbModule],
  controllers: [MachineController],
  providers: [MachineService, MachineRepository],
  exports: [MachineService],
})
export class MachineModule {}
