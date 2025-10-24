import { IsString, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../enum/user-role.enum';
import { UserStatus } from '../enum/user-status.enum';

export class CreateUserDto {
  @IsString()
  userId!: string;

  @IsString()
  name!: string;

  @IsString()
  password!: string;

  @IsEnum(UserRole)
  role!: UserRole;

  @IsOptional()
  @IsString()
  signPath?: string | null;

  @IsEnum(UserStatus)
  status!: UserStatus;
}