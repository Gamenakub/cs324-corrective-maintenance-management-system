import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class DecidePurchaseRequestDto {
  @IsInt()
  purchase_request_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
