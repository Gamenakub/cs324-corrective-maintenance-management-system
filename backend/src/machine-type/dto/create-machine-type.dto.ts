import { IsString } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machine_type: string;

  @IsString()
  description: string;
}
