import { SparePartRequestStatus } from "../enum/spare-part-request-status.enum";

export interface SparePartRequest {
  spare_part_request_id: number;
  request_date: Date;
  status: SparePartRequestStatus;
  rejected_reason?: string | null; 
  considered_by?: number | null;
  task_no?: number | null;
  repair_request_id?: number | null;
  requested_by: number;
  operated_by: number;
}

export interface SparePartRequestList {
  spare_part_request_id: number;
  part_id: number;
  quantity: number;
}