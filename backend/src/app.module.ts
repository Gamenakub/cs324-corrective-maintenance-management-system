import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { DbModule } from './db/db.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { UploadModule } from './upload/upload.module';
import { RequestModule } from './repair-request/repair-request.module';
import { MachineModule } from './machine/machine.module';
import { MachineTypeModule } from './machine-type/machine-type.module';
import { SparePartModule } from './spare-part/spare-part.module';
import { RepairTaskModule } from './repair-task/repair-task.module';
import { SparePartRequestModule } from './spare-part-request/spare-part-request.module';
import { PurchaseRequestModule } from './purchase-request/purchase-request.module';
import { StatusLogController } from './status-log/status-log.controller';
import { StatusLogService } from './status-log/status-log.service';
import { StatusLogModule } from './status-log/status-log.module';

@Module({
  imports: [
    DbModule,
    UserModule,
    AuthModule,
    UploadModule,
    RequestModule,
    MachineModule,
    MachineTypeModule,
    SparePartModule,
    RepairTaskModule,
    SparePartRequestModule,
    PurchaseRequestModule,
    StatusLogModule,
  ],
  controllers: [AppController, StatusLogController],
  providers: [AppService, StatusLogService],
})
export class AppModule {}
