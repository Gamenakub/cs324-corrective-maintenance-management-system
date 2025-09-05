import { IsInt, IsArray, ValidateNested, IsOptional, IsDateString, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateItemDto {
  @IsInt()
  technician_id: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  start_time?: string;
}

export class CreateRepairTasksDto {
  @IsInt()
  repair_request_id: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateItemDto)
  items: CreateItemDto[];
}
