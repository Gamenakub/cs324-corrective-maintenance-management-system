import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Request,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { UploadService } from './upload.service';
import { extname } from 'path';
import { AuthGuard } from '../auth/guards/auth.guard';
import { existsSync, mkdirSync } from 'fs';

function storageConfig(folder: string) {
  const baseUploadPath = './uploads';

  return {
    storage: diskStorage({
      destination: (req, file, callback) => {
        const uploadDir = `${baseUploadPath}/${folder}`;
        if (!existsSync(uploadDir)) {
          mkdirSync(uploadDir, { recursive: true });
        }
        callback(null, uploadDir);
      },
      filename: (_req, file, callback) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
        callback(null, unique);
      },
    }),
    folder,
  };
}

const profileStorageConfig = storageConfig('profile');
const signatureStorageConfig = storageConfig('signature');

@Controller('upload')
@UseGuards(AuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) { }

  // @Post('profile')
  // @UseInterceptors(FileInterceptor('file', { storage: profileStorageConfig.storage }))
  // async uploadProfile(@UploadedFile() file: Express.Multer.File, @Request() req) {
  //   const user = req.user;
  //   console.log('req user', user.sub)

  //   const relativePath = `${profileStorageConfig.folder}/${file.filename}`;
  //   const url = await this.uploadService.saveProfilePath(Number(user.sub), relativePath);
  //   return { message: 'Profile uploaded', profilePath: url };
  // }

  @Post('signature')
  @UseInterceptors(FileInterceptor('file', { storage: signatureStorageConfig.storage }))
  async uploadSignature(@UploadedFile() file: Express.Multer.File, @Request() req) {
    const user = req.user;
    console.log('req user', user.sub)

    const relativePath = `${signatureStorageConfig.folder}/${file.filename}`;
    const url = await this.uploadService.saveSignaturePath(Number(user.sub), relativePath);
    return { message: 'Signature uploaded', signaturePath: url };
  }
}
