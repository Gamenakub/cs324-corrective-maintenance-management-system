import { IsInt } from 'class-validator';

export class AcceptTaskDto {
  @IsInt()
  task_no: number;
}
