import { IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { RepairTaskStatus } from '../enums/repair-task-status.enum';

export class SubmitTaskDto {
  @IsInt()
  taskNo!: number;

  @IsString()
  @IsNotEmpty()
  status!: RepairTaskStatus;

  @IsOptional()
  @Type(() => Date)
  endTime?: Date;
}
