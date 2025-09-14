import { IsInt, IsIn, IsOptional, IsDateString } from 'class-validator';

export class UpdateRepairTaskDto {
  @IsInt()
  taskNo: number;

  @IsIn(['IN_PROGRESS', 'DONE', 'REJECTED'])
  newStatus: 'IN_PROGRESS' | 'DONE' | 'REJECTED';

  @IsOptional()
  @IsDateString()
  endTime?: string;
}
