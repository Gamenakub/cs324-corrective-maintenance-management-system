export type RepairTaskMachineDto = {
  machineId: number;
  machineTypeId: number;
  serialNo: string;
  description: string | null;
  expectedDate: string | null;
  machineName: string,
};