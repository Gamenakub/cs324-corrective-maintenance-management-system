import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

export class DecidePurchaseRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  rejectedReason?: string;
}
