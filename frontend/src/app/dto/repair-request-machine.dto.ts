import { MachineRepairStatus, MachineStatus } from "../enum/machine-status.enum";

export interface RepairRequestMachine {
  serialNo: string;
  description: string | null;
  expectedDate: string;
  machineName: string,
  machineStatus: MachineStatus,
  repairStatus: MachineRepairStatus,
  machineType: string,
  machineDescription: string
};