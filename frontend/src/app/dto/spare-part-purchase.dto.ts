import { SparePartPurchaseStatus } from "../enum/spare-part-purchase-status.enum";
import { SparePartRequest } from "./spare-part-request.dto";

export interface PurchaseRequestItem {
  partId: number;
  partName: string;
  quantity: number;
}

export interface PurchaseRequest {
  purchaseRequestId: number;
  requestedBy: number;
  taskNo: number | null;
  status: SparePartPurchaseStatus | string;
  consideredBy: string | null;
  rejectedReason: string | null;
  requestDate: Date;
  parts?: PurchaseRequestItem[];
  sparePartRequest?: SparePartRequest;
  remark?: string;
}