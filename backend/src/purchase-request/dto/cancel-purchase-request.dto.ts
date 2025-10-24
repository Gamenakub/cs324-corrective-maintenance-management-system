import { IsInt, IsArray, Min } from 'class-validator';

export class UpdateSparePartRequestItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) quantity: number;
}

export class UpdateSparePartRequestItemsDto {
  @IsArray() items: UpdateSparePartRequestItemDto[];
}
