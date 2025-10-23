import { SparePartResponseDto } from "src/spare-part/dto/spare-part-response.dto";

export type MachineTypeResponseDto = {
  machineType: string;
  description: string | null;
  parts: SparePartResponseDto[] 
};