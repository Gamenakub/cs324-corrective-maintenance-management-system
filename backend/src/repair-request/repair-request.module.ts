import { Module } from '@nestjs/common';
import { RequestController } from './repair-request.controller';
import { RequestService } from './repair-request.service';
import { DbModule } from '../db/db.module';
import { RequestRepository } from './repair-request.repository';

@Module({
  imports: [DbModule],
  controllers: [RequestController],
  providers: [RequestService, RequestRepository],
  exports: [RequestService],
})
export class RequestModule {}
