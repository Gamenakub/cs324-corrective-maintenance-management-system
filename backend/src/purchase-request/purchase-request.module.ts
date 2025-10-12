import { Module } from '@nestjs/common';
import { DbModule } from '../db/db.module';
import { PurchaseRequestController } from './purchase-request.controller';
import { PurchaseRequestService } from './purchase-request.service';
import { PurchaseRequestRepository } from './purchase-request.repository';

@Module({
  imports: [DbModule],
  controllers: [PurchaseRequestController],
  providers: [PurchaseRequestService, PurchaseRequestRepository],
  exports: [PurchaseRequestService]
})
export class PurchaseRequestModule {}
