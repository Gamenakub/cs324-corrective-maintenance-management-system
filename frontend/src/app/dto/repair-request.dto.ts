import { RepairRequestMachine } from "./repair-request-machine.dto";

export interface RepairRequest {
  repairRequestId: number;
  requestedBy: string;
  requestTo: string;
  requestDate: Date;
  status: string;
  machine?: RepairRequestMachine[];
}