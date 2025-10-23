import {
  IsString, IsISO8601, MinLength
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
  @IsString()
  @Type(() => String)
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

  @IsString()
  @Type(() => String)
  requestedBy!: string;

  @IsString()
  @Type(() => String)
  requestTo!: string;
}

