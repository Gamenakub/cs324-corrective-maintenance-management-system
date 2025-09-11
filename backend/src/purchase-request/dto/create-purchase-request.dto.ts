import { IsInt, IsOptional, IsArray, Min, IsString } from 'class-validator';

export class CreatePurchaseRequestItemDto {
  @IsInt() part_id: number;
  @IsInt() @Min(1) quantity: number;
}

export class CreatePurchaseRequestDto {
  @IsOptional() @IsInt() task_no?: number;
  @IsOptional() @IsInt() repair_request_id?: number;
  @IsOptional() @IsInt() spare_part_request_id?: number;
  @IsArray() items: CreatePurchaseRequestItemDto[];
}
