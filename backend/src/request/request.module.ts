import { Module } from '@nestjs/common';
import { RequestController } from './request.controller';
import { RequestService } from './request.service';
import { DbModule } from '../db/db.module';
import { RequestRepository } from './request.repository';

@Module({
  imports: [DbModule],
  controllers: [RequestController],
  providers: [RequestService, RequestRepository],
  exports: [RequestService],
})
export class RequestModule {}
