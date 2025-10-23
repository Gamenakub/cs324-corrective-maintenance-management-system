import { SparePartRequestStatus } from "../enum/spare-part-request-status.enum";

export interface SparePartRequest {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus;
  rejectReason?: string | null;
  consideredBy?: number | null;
  taskNo?: number | null;
  repairRequestId?: number | null;
  requestedBy: number;
  operatedBy: number;
}

export interface SparePartRequestList {
  sparePartRequestId: number;
  partId: number;
  quantity: number;
}
