export type RepairTaskMachineDto = {
  machineId: number;
  serialNo: string;
  description: string | null;
  expectedDate: string | null;
  machineName: string,
};