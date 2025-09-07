import {
  IsArray, ArrayMinSize, ValidateNested,
  IsString, IsISO8601, MinLength, IsInt
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
  @IsString()
  @MinLength(1)
  @Type(() => String)
  machine_id!: string;

  @IsString()
  @MinLength(1)
  @Type(() => String)
  description!: string;

  @IsISO8601({ strict: true })
  @Type(() => String)
  deadline!: string;

  @IsInt()
  @Type(() => Number)
  requested_by!: number;

  @IsInt()
  @Type(() => Number)
  requested_to!: number;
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
    repair_request_id: string | number;
    machine_id: string;
    description: string;
    requested_by: number;
    deadline: string;
    status?: string;
  }>;
}
