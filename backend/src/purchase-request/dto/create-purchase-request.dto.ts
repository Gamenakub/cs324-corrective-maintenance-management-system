import { IsInt, IsOptional, IsArray, Min, IsString } from 'class-validator';

export class CreatePurchaseRequestItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) quantity: number;
}

export class CreatePurchaseRequestDto {
  @IsOptional() @IsInt() taskNo?: number;
  @IsOptional() @IsInt() repairRequestId?: number;
  @IsOptional() @IsInt() sparePartRequestId?: number;
  @IsArray() items: CreatePurchaseRequestItemDto[];
}
