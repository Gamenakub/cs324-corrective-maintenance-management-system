import { Module } from '@nestjs/common';
import { SparePartRequestController } from './spare-part-request.controller';
import { SparePartRequestService } from './spare-part-request.service';
import { DbModule } from '../db/db.module';
import { SparePartRequestRepository } from './spare-part-request.repository';

@Module({
  imports: [DbModule],
  controllers: [SparePartRequestController],
  providers: [SparePartRequestService, SparePartRequestRepository],
  exports: [SparePartRequestService],
})
export class SparePartRequestModule {}
