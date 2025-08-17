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
@Module({
  imports: [UserModule, AuthModule, UploadModule, PrismaModule, RequestModule],
  controllers: [AppController, UploadController, RequestController],
  providers: [AppService, UploadService, PrismaService, RequestService],
})
export class AppModule {}
