import { IsInt, IsArray, Min } from 'class-validator';

export class CancelSparePartRequestDto {
  @IsInt() spare_part_request_id: number;
}

export class UpdateSparePartRequestItemDto {
  @IsInt() part_id: number;
  @IsInt() @Min(1) quantity: number;
}

export class UpdateSparePartRequestItemsDto {
  @IsInt() spare_part_request_id: number;
  @IsArray() items: UpdateSparePartRequestItemDto[];
}
