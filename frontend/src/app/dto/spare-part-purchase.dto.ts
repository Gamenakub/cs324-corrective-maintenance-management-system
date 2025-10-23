import { SparePartPurchaseStatus } from "../enum/spare-part-purchase-status.enum";

export interface SparePartPurchase {
  purchaseRequestId: number;
  requestedBy: number;     // FK -> User.user_id
  requestDate: Date;
  status: SparePartPurchaseStatus;           // VARCHAR(20)
  rejectReason?: string | null;
  consideredBy?: number | null; // FK -> User.user_id
  taskNo?: number | null;
  repairRequestId?: number | null;
  remark?: string | null;
}

export interface SparePartPurchaseList {
  purchaseRequestId: number;
  partId: number;
  quantity: number;
}