import { RepairTaskStatus } from "../enums/repair-task-status.enum";

export type RepairTaskResponseDto = {
      taskNo: number;
      repairRequestId: number;
      technicianId: string;
      taskStatus: RepairTaskStatus;
      startTime: Date | null;
      endTime: Date | null;
}