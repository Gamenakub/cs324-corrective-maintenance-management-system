import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateMachineTypeDto {
  @IsOptional()
  @IsString()
  machineType?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  partIds?: string[];
}
