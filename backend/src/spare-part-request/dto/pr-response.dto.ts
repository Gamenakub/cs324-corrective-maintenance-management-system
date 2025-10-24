import { PurchaseRequestStatus } from "src/purchase-request/enums/purchase-request.enum";

export type PurchaseRequest = {
  purchaseRequestId: string;
  status: PurchaseRequestStatus;
  taskNo: number | null;
  repairRequestId: number | null;
  items?: PurchaseRequestItem[];
};

export type PurchaseRequestItem = { purchaseRequestId: string; partId: number; quantity: number };

