import { IsInt, IsString, Min } from 'class-validator';

export class CreateSparePartDto {
  @IsString()
  part_name: string;

  @IsInt()
  @Min(1)
  unit: number;

  @IsInt()
  @Min(0)
  quantity: number;

  @IsInt()
  @Min(0)
  available: number;
}
