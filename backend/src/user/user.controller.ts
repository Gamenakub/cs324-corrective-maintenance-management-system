import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UserRow } from './user.repository';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll() {
    return this.userService.findAll();
  }

  @Get(':userId')
  async findById(@Param('userId') userId: string) {
    const user = await this.userService.findByUserId(userId);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  @Post()
  async create(@Body() body: { userId: string; name: string; password: string }) {
    return this.userService.createUser(body);
  }

  @Patch(':userId')
  async update(
    @Param('userId') userId: string,
    @Body() body: Partial<UserRow>,
  ) {
    return this.userService.updateUser(userId, body);
  }

  @Patch(':userId/delete')
  async softDelete(@Param('userId') userId: string) {
    return this.userService.deleteUser(userId);
  }
}
