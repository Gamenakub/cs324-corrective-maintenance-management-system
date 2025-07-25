import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

@Post('login')
@Public()
@HttpCode(HttpStatus.OK)
async signIn(
  @Body() signInDto: Record<string, any>,
  @Res({ passthrough: true }) res: Response,) {
  const { access_token, user } = await this.authService.signIn(
    signInDto.email,
    signInDto.password,
  );

  // set cookie ผ่าน req.res
  res.cookie('access_token', access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 1000 * 60 * 60,
  });

  return {
    message: 'Login successful',
    user: {
      id: user.sub,
      username: user.username,
      role: user.role,
    },
  };
}
  @UseGuards(AuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }

  @UseGuards(AuthGuard)
  @Get('check')
  check(@Request() req) {
    return req.user;
  }
}