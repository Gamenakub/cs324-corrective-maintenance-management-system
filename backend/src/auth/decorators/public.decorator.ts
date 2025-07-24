import { SetMetadata } from '@nestjs/common';
//ใช้เมื่อไม่ต้องการ token
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);