import {
  IsArray, ArrayMinSize, ValidateNested,
  IsString, IsISO8601, MinLength, IsInt
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
  @IsString()
  @MinLength(1)
  @Type(() => String)
  serialNo!: string;

  @IsString()
  @MinLength(1)
  @Type(() => String)
  description!: string;

  @IsISO8601({ strict: true })
  @Type(() => String)
  deadline!: string;

  @IsInt()
  @Type(() => Number)
  requestedBy!: number;

  @IsInt()
  @Type(() => Number)
  requestedTo!: number;
}

export class CreateMaintenanceRequestsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RequestItemDto)
  requests!: RequestItemDto[];
}

export class CreateMaintenanceRequestsResponseDto {
  items!: Array<{
    repairRequestId: string | number;
    serialNo: string;
    description: string;
    requestedBy: number;
    requestedTo: number;
    deadline: string;
    status?: string;
  }>;
}
