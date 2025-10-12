import { Module } from '@nestjs/common';
import { RepairTaskService } from './repair-task.service';
import { RepairTaskController } from './repair-task.controller';
import { DbModule } from '../db/db.module';
import { RepairTaskRepository } from './repair-task.repository';

@Module({
  imports: [DbModule],
  controllers: [RepairTaskController],
  providers: [RepairTaskService, RepairTaskRepository],
  exports: [RepairTaskService],
})
export class RepairTaskModule {}
