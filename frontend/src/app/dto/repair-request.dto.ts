export interface RepairRequest {
  repair_request_id: number; 
  request_date: Date;
  requested_by: number;
  request_to: number;
  status: "New" | "Accepted" | "Assigned" | "In Progress" | "Waiting for approve" | "Rework" | "Closed";       // VARCHAR(20)
}