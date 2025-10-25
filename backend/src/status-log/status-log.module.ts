import { Module } from '@nestjs/common';
import { DbModule } from 'src/db/db.module';
import { StatusLogController } from './status-log.controller';
import { StatusLogService } from './status-log.service';
import { StatusLogRepository } from './status-log.repository';

@Module({
  imports: [DbModule],
  controllers: [StatusLogController],
  providers: [StatusLogService, StatusLogRepository],
  exports: [StatusLogService],
})
export class StatusLogModule {}