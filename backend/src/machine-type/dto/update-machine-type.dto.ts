import { IsOptional, IsString } from 'class-validator';

export class UpdateMachineTypeDto {
  @IsOptional()
  @IsString()
  machineType?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
