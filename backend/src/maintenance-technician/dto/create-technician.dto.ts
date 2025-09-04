import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTechnicianDto {
  @IsEmail()
  email: string;

  @IsString()
  username: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  signature_path?: string;
}
