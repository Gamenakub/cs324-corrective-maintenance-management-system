import { SparePart } from "./spare-part.dto";

export type MachineType = {
  machineType: string;
  description: string;
  parts: SparePart[];
};
