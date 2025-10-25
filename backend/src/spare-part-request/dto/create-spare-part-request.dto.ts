import { IsArray, IsInt, Min, ValidateNested, IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

class ItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) quantity: number;
}

export class CreateSparePartRequestDto {
  @IsInt() taskNo: number;
  @IsInt() repairRequestId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}

export class DecideSparePartRequestDto {
  @IsInt() sparePartRequestId: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  rejectedReason?: string;
}
