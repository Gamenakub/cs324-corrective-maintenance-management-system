import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
  ) { }

  async login(
    userId: string,
    password: string,
  ): Promise<{ access_token: string; user: any }> {
    const user = await this.usersService.findByUserId(userId);
    if (!user) {
      throw new UnauthorizedException('ไม่พบผู้ใช้งาน');
    }

    const isPasswordMatching = await bcrypt.compare(password, user.password);
    if (!isPasswordMatching) {
      throw new UnauthorizedException('รหัสผ่านไม่ถูกต้อง');
    }

    const payload = { id: user.userId, name: user.name, role: user.role };

    return {
      access_token: await this.jwtService.signAsync(payload),
      user: payload,
    };
  }
}
