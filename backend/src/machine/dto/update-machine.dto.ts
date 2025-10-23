import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateMachineDto {
  @IsInt()
  machineId: number;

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
