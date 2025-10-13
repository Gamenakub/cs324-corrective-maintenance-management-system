import {
  IsArray, ArrayMinSize, ValidateNested,
  IsString, IsISO8601, MinLength
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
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

export class CreateMaintenanceRequestsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RequestItemDto)
  requests!: RequestItemDto[];
}

export type MachineRequest = {
  serialNo: string;
  description: string | null;
  expectedDate: string;
};

export class CreateMaintenanceRequestsResponseDto {
  items!: Array<{
    repairRequestId: number;
    requestedBy: string;
    requestTo: string;
    requestDate: string;
    status: string;
    machine?: MachineRequest
  }>;
}
