import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module';
import { PurchaseRequestController } from './purchase-request.controller';
import { PurchaseRequestService } from './purchase-request.service';

@Module({
  imports: [DbModule],
  controllers: [PurchaseRequestController],
  providers: [PurchaseRequestService],
  exports: [PurchaseRequestService]
})
export class PurchaseRequestModule {}
