import { IsInt, IsArray, Min, IsOptional, IsString } from 'class-validator';

export class ReceivePurchaseItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) recievedQuantity: number;
}

export class ReceivePurchaseRequestDto {
  @IsInt() purchaseRequestId: number;
  @IsArray() items: ReceivePurchaseItemDto[];
}
