import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadService {
  saveFilePath(filename: string): string {
    const path = `/uploads/${filename}`;
    console.log('Saved to DB:', path);
    return path;
  }
}
