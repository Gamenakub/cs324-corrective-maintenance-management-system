import { IsString, IsOptional, IsArray, IsInt } from 'class-validator';

export class UpdateMachineTypeDto {
  @IsInt()
  machineTypeId: number;

  @IsOptional()
  @IsString()
  machineType?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  partIds?: number[];
}
