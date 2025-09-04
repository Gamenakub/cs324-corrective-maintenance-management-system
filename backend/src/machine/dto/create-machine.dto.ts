import { IsOptional, IsString } from 'class-validator';

export class CreateMachineDto {
  @IsString()
  serial_no: string;

  @IsString()
  name: string;

  @IsString()
  machine_type: string;

  @IsOptional()
  @IsString()
  description?: string;
}
