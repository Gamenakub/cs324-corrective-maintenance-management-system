import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyRecaptcha } from '../utils/recaptcha.util';

@Injectable()
export class RecaptchaGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const token = req.body?.captchaToken

    if (!token || typeof token !== 'string') {
      throw new BadRequestException('Please verify captcha');
    }

    const ok = await verifyRecaptcha(token);
    if (!ok) {
      throw new UnauthorizedException('Captcha verification failed');
    }
    return true;
  }
}
