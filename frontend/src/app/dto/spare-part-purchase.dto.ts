import { SparePartPurchaseStatus } from "../enum/spare-part-purchase-status.enum";

export interface SparePartPurchase {
  purchase_request_id: string;
  requested_by: number;     // FK -> User.user_id
  request_date: Date;
  status: SparePartPurchaseStatus;           // VARCHAR(20)
  rejected_reason?: string | null;
  considered_by?: number | null; // FK -> User.user_id
  task_no?: number | null;
  repair_request_id?: number | null;
  remark?: string | null;
}

export interface SparePartPurchaseList {
  purchase_request_id: number;
  part_id: number;
  quantity: number;
}