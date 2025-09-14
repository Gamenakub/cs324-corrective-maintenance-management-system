import { IsInt, IsString } from 'class-validator';

export class MarkOrderedDto {
  @IsInt() purchaseRequestId: number;
}
