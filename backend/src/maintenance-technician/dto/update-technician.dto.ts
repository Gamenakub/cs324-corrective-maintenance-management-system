import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateTechnicianDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  signature_path?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
