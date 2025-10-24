import { MachineStatus } from "../enum/machine-status.enum";
import { MachineRepairStatus } from "../enum/machine-status.enum";
import { Comment } from "./comment.dto";

export interface Machine {
  machineId: number;
  serialNo: string;
  machineName: string;
  machineStatus: MachineStatus;
  repairStatus: MachineRepairStatus;
  machineTypeId: number;
  description?: string | null;
}

export interface MachineReqList {
  machineId: number;
  machineName: string;
  repairRequestId: number;
  description?: string | null;
  expectedDate?: Date | null;
  Comment?: Comment | null;
}

export interface MachineTaskList {
  machineId: number;
  repairRequestId: number;
  taskNo: number;
  description?: string | null;
  expectedDate?: Date | null;
}