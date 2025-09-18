import { Module } from '@nestjs/common';
import { SparePartService } from './spare-part.service';
import { SparePartController } from './spare-part.controller';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [SparePartController],
  providers: [SparePartService],
  exports: [SparePartService],
})
export class SparePartModule {}
