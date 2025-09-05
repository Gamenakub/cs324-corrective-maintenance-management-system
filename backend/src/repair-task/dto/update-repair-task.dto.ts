import { IsInt, IsIn, IsOptional, IsDateString } from 'class-validator';

export class UpdateRepairTaskDto {
  @IsInt()
  task_no: number;

  @IsIn(['IN_PROGRESS', 'DONE', 'REJECTED'])
  new_status: 'IN_PROGRESS' | 'DONE' | 'REJECTED';

  @IsOptional()
  @IsDateString()
  end_time?: string;
}
