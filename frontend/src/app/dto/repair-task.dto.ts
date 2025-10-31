import { RepairTaskStatus } from "../enum/repair-task-status.enum";

  export type RepairTask = {
    taskNo: number;
    repairRequestId: number;
    technicianId: string;
    taskStatus: RepairTaskStatus;
    startTime: string | null;
    endTime: string | null;
    remark: string | null;
    machine: {
      machineId: number;
      serialNo: string;
      description: string | null;
      expectedDate: string | null;
      machineName: string;
      machineTypeId: number;
    } | null;
  };