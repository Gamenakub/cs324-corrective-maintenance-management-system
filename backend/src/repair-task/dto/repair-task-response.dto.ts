import { RepairTaskStatus } from "../enums/repair-task-status.enum";
import { RepairTaskMachineDto } from "./repair-task-machine.dto";

export type RepairTaskResponseDto = {
      taskNo: number;
      repairRequestId: number;
      technicianId: string;
      taskStatus: RepairTaskStatus;
      startTime: Date | null;
      endTime: Date | null;
      machine: RepairTaskMachineDto | null;
      remark: string | null;
}