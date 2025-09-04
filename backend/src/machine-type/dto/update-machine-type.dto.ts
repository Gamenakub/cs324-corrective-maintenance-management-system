import { IsOptional, IsString } from 'class-validator';

export class UpdateMachineTypeDto {
  @IsOptional()
  @IsString()
  machine_type?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
