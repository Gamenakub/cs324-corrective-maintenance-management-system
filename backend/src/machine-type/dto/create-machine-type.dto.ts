import { IsString } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machineType: string;

  @IsString()
  description: string;
}
