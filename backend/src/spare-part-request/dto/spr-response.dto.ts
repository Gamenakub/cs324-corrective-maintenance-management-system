import { SparePartRequestStatus } from "../enums/spare-part-request-status.enum";
import { PurchaseRequest } from "./pr-response.dto";

export type SparePartRequestItem = {
  sparePartRequestListId: number;
  partId: number;
  quantity: number;
  part?: { partId: number; partName: string; unit: string; available: 0 | 1; quantity: number };
};

export type SparePartRequest = {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus | string;
  requestedBy: string;
  approvedBy: string | null;
  taskNo: number;
  repairRequestId: number;
  items?: SparePartRequestItem[];
  purchaseRequests?: PurchaseRequest[];
};