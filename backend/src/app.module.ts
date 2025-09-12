import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { UploadService } from './upload/upload.service';
import { UploadController } from './upload/upload.controller';
import { UploadModule } from './upload/upload.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { RequestService } from './request/request.service';
import { RequestController } from './request/request.controller';
import { RequestModule } from './request/request.module';
import { MaintenanceTechnicianModule } from './maintenance-technician/maintenance-technician.module';
import { MachineController } from './machine/machine.controller';
import { MachineService } from './machine/machine.service';
import { MachineModule } from './machine/machine.module';
import { MachineTypeController } from './machine-type/machine-type.controller';
import { MachineTypeService } from './machine-type/machine-type.service';
import { MachineTypeModule } from './machine-type/machine-type.module';
import { SparePartController } from './spare-part/spare-part.controller';
import { SparePartService } from './spare-part/spare-part.service';
import { SparePartModule } from './spare-part/spare-part.module';
import { RepairTaskController } from './repair-task/repair-task.controller';
import { RepairTaskService } from './repair-task/repair-task.service';
import { RepairTaskModule } from './repair-task/repair-task.module';
import { SparePartRequestController } from './spare-part-request/spare-part-request.controller';
import { SparePartRequestService } from './spare-part-request/spare-part-request.service';
import { SparePartRequestModule } from './spare-part-request/spare-part-request.module';
import { PurchaseRequestController } from './purchase-request/purchase-request.controller';
import { PurchaseRequestService } from './purchase-request/purchase-request.service';
import { PurchaseRequestModule } from './purchase-request/purchase-request.module';
@Module({
  imports: [UserModule, AuthModule, UploadModule, PrismaModule, RequestModule, MaintenanceTechnicianModule, MachineModule, MachineTypeModule, SparePartModule, RepairTaskModule, SparePartRequestModule, PurchaseRequestModule],
  controllers: [AppController, UploadController, RequestController, MachineController, MachineTypeController, SparePartController, RepairTaskController, SparePartRequestController, PurchaseRequestController],
  providers: [AppService, UploadService, PrismaService, RequestService, MachineService, MachineTypeService, SparePartService, RepairTaskService, SparePartRequestService, PurchaseRequestService],
})
export class AppModule {}
