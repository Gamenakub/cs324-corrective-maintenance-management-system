import { IsString, IsArray, IsOptional, ArrayNotEmpty } from 'class-validator';

export class CreateMachineTypeDto {
  @IsString()
  machineType: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  // ✅ allow array of part IDs
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  partId: string[];
}
