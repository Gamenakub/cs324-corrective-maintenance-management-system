import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class DecidePurchaseRequestDto {
  @IsString()
  purchaseRequestId: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
