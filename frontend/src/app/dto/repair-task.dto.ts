export interface RepairTask {
  [x: string]: any;
  task_no: number;
  repair_request_id: number;
  technician_id: number;
  task_status: "New" | "In Progress" | "Waiting for approval" | "Waiting for parts purchase" | "Waiting for parts" | "Closed";
  start_date?: Date;
  end_date?: Date | null;   // TIMESTAMP
}