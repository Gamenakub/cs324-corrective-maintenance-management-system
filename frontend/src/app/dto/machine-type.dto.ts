import { SparePart } from "./spare-part.dto";

export type MachineType = {
  id: number;
  machineType: number;
  description: string;
  partsNeeded: SparePart[];
};
