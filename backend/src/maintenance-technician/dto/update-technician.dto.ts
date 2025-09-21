import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateTechnicianDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsString()
  signaturePath?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
