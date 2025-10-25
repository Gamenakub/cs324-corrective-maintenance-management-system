import { RepairTaskStatus } from "../enum/repair-task-status.enum";

export interface RepairTask {
  [x: string]: any;
  taskNo: number;
  repairRequestId: number;
  technicianId: number;
  taskStatus: RepairTaskStatus
  startDate?: Date;
  endDate?: Date | null;
  remark?: string;
}