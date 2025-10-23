import {
  IsArray, ArrayMinSize, ValidateNested,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RequestItemDto } from './repair-request.dto';
import { RepairRequestMachineDto } from './repair-request-machine.dto';

export class CreateRepairRequestsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => RequestItemDto)
  requests!: RequestItemDto[];

  @IsString()
  @Type(() => String)
  requestedBy!: string;

  @IsString()
  @Type(() => String)
  requestTo!: string;
}
