import { MachineStatus } from "src/machine/enums/machine-status.enum";

export type RepairRequestMachineDto = {
  machineId: number;
  serialNo: string;
  description: string | null;
  expectedDate: string | null;
  machineName: string,
  machineStatus: MachineStatus,
  machineType: string,
  machineDescription: string
};