import { Module } from '@nestjs/common';
import { RepairTaskService } from './repair-task.service';
import { RepairTaskController } from './repair-task.controller';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [RepairTaskController],
  providers: [RepairTaskService],
  exports: [RepairTaskService],
})
export class RepairTaskModule {}
