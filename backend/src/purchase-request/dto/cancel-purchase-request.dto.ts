import { IsInt, IsArray, Min } from 'class-validator';

export class CancelSparePartRequestDto {
  @IsInt() sparePartRequestId: number;
}

export class UpdateSparePartRequestItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) quantity: number;
}

export class UpdateSparePartRequestItemsDto {
  @IsInt() sparePartRequestId: number;
  @IsArray() items: UpdateSparePartRequestItemDto[];
}
