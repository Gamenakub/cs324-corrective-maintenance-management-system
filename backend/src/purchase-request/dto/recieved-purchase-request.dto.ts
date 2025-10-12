import { IsInt, IsArray, Min, IsOptional, IsString } from 'class-validator';

export class ReceivePurchaseItemDto {
  @IsInt() partId: number;
  @IsInt() @Min(1) recievedQuantity: number;
}

export class ReceivePurchaseRequestDto {
  @IsString() purchaseRequestId: string;
  @IsArray() items: ReceivePurchaseItemDto[];
}
