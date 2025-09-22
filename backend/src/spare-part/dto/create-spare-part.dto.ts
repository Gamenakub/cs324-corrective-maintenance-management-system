import { IsInt, IsString, Min } from 'class-validator';

export class CreateSparePartDto {
  @IsString()
  partId: string;

  @IsString()
  partName: string;

  @IsInt()
  @Min(1)
  unit: string;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsInt()
  @Min(0)
  available: number;
}
