import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateMachineDto {
  @IsString()
  serialNo: string;

  @IsString()
  machineName: string;

  @IsInt()
  machineTypeId: number;

  @IsOptional()
  @IsString()
  description?: string;
}
