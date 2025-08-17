import {
  IsArray, ArrayMinSize, ValidateNested,
  IsString, IsISO8601, MinLength
} from 'class-validator';
import { Type } from 'class-transformer';

export class RequestItemDto {
  @IsString()
  machineId!: string;

  @IsString()
  @MinLength(1)
  description!: string;

  @IsISO8601({ strict: true })
  deadline!: string; // ส่งเป็น ISO จาก frontend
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
    id: string | number;
    machineId: string;
    description: string;
    deadline: string;
  }>;
}
