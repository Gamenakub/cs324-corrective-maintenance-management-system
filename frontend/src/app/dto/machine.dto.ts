import { MachineStatus } from "../enum/machine-status.enum";
import { RepairRequestStatus } from "../enum/repair-request-status.enum";
import { Comment } from "./comment.dto";

export interface Machine {
  serial_no: string;
  machine_name: string;
  machine_status: MachineStatus;
  repair_status: RepairRequestStatus | null;
  machine_type: string;
  description?: string | null;
}

export interface MachineReqList {
  serial_no: string;
  repair_request_id: number;
  description?: string | null;
  expected_date?: Date | null;
  Comment?: Comment | null;
}

export interface MachineTaskList {
  serial_no: string;
  repair_request_id: number;
  task_no: number;
  description?: string | null;
  expected_date?: Date | null;
}