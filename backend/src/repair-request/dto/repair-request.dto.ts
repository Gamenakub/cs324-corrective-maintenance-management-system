import {
  IsString, IsISO8601, MinLength,
  IsInt
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
  @IsInt()
  machineId!: number;

  @IsString()
  @MinLength(1)
  @Type(() => String)
  serialNo!: string;

  @IsString()
  @Type(() => String)
  description!: string;

  @IsISO8601({ strict: true })
  @Type(() => String)
  deadline!: string;
}

