import { Module } from '@nestjs/common';
import { MachineTypeService } from './machine-type.service';
import { MachineTypeController } from './machine-type.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [MachineTypeController],
  providers: [MachineTypeService, PrismaService],
  exports: [MachineTypeService],
})
export class MachineTypeModule {}
