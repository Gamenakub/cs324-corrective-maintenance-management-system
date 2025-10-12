import { IsInt, IsString } from 'class-validator';

export class MarkOrderedDto {
  @IsString() purchaseRequestId: string;
}
