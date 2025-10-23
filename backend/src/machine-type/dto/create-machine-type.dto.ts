import { IsArray, IsInt, IsString } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machineType: string;

  @IsString()
  description: string;

  @IsArray()
  @IsInt({ each: true })
  partIds: string[];
}
