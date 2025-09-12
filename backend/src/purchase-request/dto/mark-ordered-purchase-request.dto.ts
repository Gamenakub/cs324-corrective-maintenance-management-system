import { IsInt, IsString } from 'class-validator';

export class MarkOrderedDto {
  @IsInt() purchase_request_id: number;
  @IsString() po_number: string;
}
