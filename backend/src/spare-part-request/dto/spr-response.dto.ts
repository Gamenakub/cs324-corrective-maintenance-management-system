import { SparePartRequestStatus } from "../enums/spare-part-request-status.enum";
import { PurchaseRequest } from "./pr-response.dto";

export type SparePartRequestItem = {
  partId: number,
  partName: string,
  quantity: number;
};

export type SparePartRequest = {
  sparePartRequestId: number;
  requestDate: Date;
  status: SparePartRequestStatus | string;
  requestedBy: string;
  consideredBy: string | null;
  taskNo: number;
  repairRequestId: number;
  rejectedReason?: string;
  parts?: SparePartRequestItem[];
  purchaseRequestId?: number;
};