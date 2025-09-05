import { Module } from '@nestjs/common';
import { RepairTaskService } from './repair-task.service';
import { RepairTaskController } from './repair-task.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [RepairTaskController],
  providers: [RepairTaskService, PrismaService],
  exports: [RepairTaskService],
})
export class RepairTaskModule {}
