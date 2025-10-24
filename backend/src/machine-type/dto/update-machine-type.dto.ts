import { IsString, IsOptional, IsArray, IsInt } from 'class-validator';

export class UpdateMachineTypeDto {
  @IsOptional()
  @IsString()
  machineType?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  partIds?: number[];
}
