import { IsInt, IsArray, ValidateNested, IsOptional, IsDateString, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateItemDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDateString()
  startTime?: string;
}

export class CreateRepairTasksDto {
  @IsInt()
  repairRequestId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateItemDto)
  items: CreateItemDto[];
}
