import { SparePart } from "./spare-part.dto";

export type MachineType = {
  machineTypeId: number;
  machineType: string;  
  description: string;
  parts: SparePart[];
};
