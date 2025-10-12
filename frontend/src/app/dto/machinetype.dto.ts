import { MachineTypeStatus } from "../enum/machine-type-status.enum";

export interface MachineType {
  machine_type: string;
  description?: string | null;
  status: MachineTypeStatus;
}

export interface MachinePartList {
  machine_type: string;
  part_id: string;
}