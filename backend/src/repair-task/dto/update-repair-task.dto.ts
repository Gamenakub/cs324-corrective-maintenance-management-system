import { IsInt, IsIn, IsOptional, IsDateString } from 'class-validator';
import { RepairTaskStatus } from '../enums/repair-task-status.enum';

export class UpdateRepairTaskDto {
  @IsInt()
  taskNo: number;

  newStatus: RepairTaskStatus;

  @IsOptional()
  @IsDateString()
  endTime?: string;
}
