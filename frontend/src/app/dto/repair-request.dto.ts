import { RepairRequestStatus } from "../enum/repair-request-status.enum";

export interface RepairRequest {
  repairRequestId: number; 
  requestDate: Date;
  requestedBy: number;
  requestTo: number;
  status: RepairRequestStatus;
}