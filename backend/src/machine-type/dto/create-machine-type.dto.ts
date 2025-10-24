import { IsArray, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machineType: string;

  @IsOptional()
  @IsString()
  description: string;

  @IsArray()
  @IsInt({ each: true })
  partIds: number[];
}
