import { IsArray, IsInt, Min, ValidateNested, IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

class ItemDto {
  @IsInt() part_id: number;
  @IsInt() @Min(1) quantity: number;
}

export class CreateSparePartRequestDto {
  @IsInt() task_no: number;
  @IsInt() repair_request_id: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];
}

export class DecideSparePartRequestDto {
  @IsInt() spare_part_request_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reject_reason?: string;
}
