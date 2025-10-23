import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateMachineDto {
  @IsOptional()
  @IsString()
  machineName?: string;

  @IsOptional()
  @IsInt()
  machineTypeId?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
