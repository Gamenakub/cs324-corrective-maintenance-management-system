import { IsInt } from 'class-validator';

export class ReceiveSparePartRequestDto {
  @IsInt()
  sparePartRequestId: number;
}
