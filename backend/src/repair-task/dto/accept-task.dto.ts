import { IsInt } from 'class-validator';

export class AcceptTaskDto {
  @IsInt()
  taskNo: number;
}
