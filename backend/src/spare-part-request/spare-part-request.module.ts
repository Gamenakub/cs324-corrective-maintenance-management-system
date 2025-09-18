import { Module } from '@nestjs/common';
import { SparePartRequestController } from './spare-part-request.controller';
import { SparePartRequestService } from './spare-part-request.service';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [SparePartRequestController],
  providers: [SparePartRequestService],
  exports: [SparePartRequestService],
})
export class SparePartRequestModule {}
