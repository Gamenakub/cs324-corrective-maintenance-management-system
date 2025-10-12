import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class DecidePurchaseRequestDto {
  @IsString()
  purchaseRequestId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
