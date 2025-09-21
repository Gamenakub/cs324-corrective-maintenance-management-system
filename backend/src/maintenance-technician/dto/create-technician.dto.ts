import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateTechnicianDto {
  @IsString()
  userId: string;

  @IsString()
  name: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  signaturePath?: string;
}
