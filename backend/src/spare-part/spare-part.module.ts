import { Module } from '@nestjs/common';
import { SparePartService } from './spare-part.service';
import { SparePartController } from './spare-part.controller';
import { DbModule } from '../db/db.module';
import { SparePartRepository } from './spare-part.repository';

@Module({
  imports: [DbModule],
  controllers: [SparePartController],
  providers: [SparePartService, SparePartRepository],
  exports: [SparePartService],
})
export class SparePartModule {}
