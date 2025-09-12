import { IsInt } from 'class-validator';

export class ReceiveSparePartRequestDto {
  @IsInt()
  spare_part_request_id: number;
}
