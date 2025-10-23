import { MachineStatus } from "../enum/machine-status.enum";
import { MachineRepairStatus } from "../enum/machine-status.enum";
import { Comment } from "./comment.dto";

export interface Machine {
  serialNo: string;
  machineName: string;
  machineStatus: MachineStatus;
  repairStatus: MachineRepairStatus;
  machineType: string;
  description?: string | null;
}

export interface MachineReqList {
  serialNo: string;
  repairRequestId: number;
  description?: string | null;
  expectedDate?: Date | null;
  Comment?: Comment | null;
}

export interface MachineTaskList {
  serialNo: string;
  repairRequestId: number;
  taskNo: number;
  description?: string | null;
  expectedDate?: Date | null;
}