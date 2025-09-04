import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateSparePartDto {
  @IsOptional()
  @IsString()
  part_name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  unit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  available?: number;

  @IsOptional()
  @IsString()
  status?: string;
}
