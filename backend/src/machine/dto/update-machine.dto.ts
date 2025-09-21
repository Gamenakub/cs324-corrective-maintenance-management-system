import { IsOptional, IsString } from 'class-validator';

export class UpdateMachineDto {
  @IsOptional()
  @IsString()
  machineName?: string;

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
