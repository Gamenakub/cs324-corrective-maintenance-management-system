import {MachineStatus } from "../enum/machine-status.enum";

export interface RepairRequestMachine {
  serialNo: string;
  description: string | null;
  expectedDate: string;
  machineName: string,
  machineStatus: MachineStatus,
  machineType: string,
  machineDescription: string
};