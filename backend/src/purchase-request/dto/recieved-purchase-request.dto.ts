import { IsInt, IsArray, Min, IsOptional, IsString } from 'class-validator';

export class ReceivePurchaseItemDto {
  @IsInt() part_id: number;
  @IsInt() @Min(1) received_quantity: number;
}

export class ReceivePurchaseRequestDto {
  @IsInt() purchase_request_id: number;
  @IsArray() items: ReceivePurchaseItemDto[];
  @IsOptional() @IsString() grn_number?: string; // ถ้ามีเลขรับของเข้า
}
