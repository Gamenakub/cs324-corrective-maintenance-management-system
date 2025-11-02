import { SparePartRequestStatus } from "../enum/spare-part-request-status.enum";
import { PurchaseRequest } from "./spare-part-purchase.dto";

export interface SparePartRequest {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus | string;
  requestedBy: string;
  consideredBy: string | null;
  taskNo: number;
  repairRequestId: number;
  rejectedReason?: string;
  parts?: SparePartItem[];
  purchaseRequests?: PurchaseRequest[];
}

export interface SparePartItem {
  partId: number,
  partName: string,
  quantity: number;
}
