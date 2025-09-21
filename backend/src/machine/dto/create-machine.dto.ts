import { IsOptional, IsString } from 'class-validator';

export class CreateMachineDto {
  @IsString()
  serialNo: string;

  @IsString()
  machineName: string;

  @IsString()
  machineType: string;

  @IsOptional()
  @IsString()
  description?: string;
}
