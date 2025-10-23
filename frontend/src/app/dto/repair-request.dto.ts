import { RepairRequestMachine } from "./repair-request-machine.dto";

export interface RepairRequest {
  repairRequestId: number;
  requestedBy: number;
  requestTo: number;
  requestDate: Date;
  status: string;
  machine?: RepairRequestMachine[];
}