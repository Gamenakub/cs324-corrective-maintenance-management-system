import { IsInt, IsString, Min } from 'class-validator';

export class CreateSparePartDto {
  @IsString()
  partId: string;

  @IsString()
  partName: string;

  @IsString()
  unit: string;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsInt()
  @Min(0)
  available: number;
}
