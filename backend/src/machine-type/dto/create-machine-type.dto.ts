import { IsArray, IsOptional, IsString } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machineType: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsArray()
  @IsString({ each: true })
  partIds: string[];
}
