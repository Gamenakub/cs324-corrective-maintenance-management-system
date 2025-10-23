import {
  Body, Controller, Get, HttpCode, HttpStatus, Post, Request, Res, UnauthorizedException,
  UseGuards, 
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { RecaptchaGuard } from './guards/recaptcha.guard';
import { access } from 'fs';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // @UseGuards(RecaptchaGuard)
  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  async signIn(
    @Body() signInDto: { userId: string; password: string; captchaToken: string },
    @Res({ passthrough: true }) res: Response,
  ) {

    const { access_token, user } = await this.authService.signIn(signInDto.userId, signInDto.password);

    res.cookie('access_token', access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60,
      path: '/',
    });

    return {
      message: 'Login successful',
      user: { id: user.id, name: user.name, role: user.role },
      access_token: access_token
    };
  }

  @Post('login-bypass')
  @Public()
  @HttpCode(HttpStatus.OK)
  async signInBypass(
    @Body() signInDto: { userId: string; password: string; captchaToken: string },
    @Res({ passthrough: true }) res: Response,
  ) {

    const { access_token, user } = await this.authService.signIn(signInDto.userId, signInDto.password);

    res.cookie('access_token', access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60,
      path: '/',
    });

    return {
      message: 'Login successful',
      user: { id: user.id, name: user.name, role: user.role },
    };
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
    };

    res.clearCookie('access_token', cookieOptions);

    res.cookie('access_token', '', {
      ...cookieOptions,
      expires: new Date(0),
    });

    return { message: 'Logout successful' };
  }

  @Get('check')
  check(@Request() req) {
    return req.user;
  }
}
