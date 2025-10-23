export type MachineResponseDto = {
  machineId: number;
  serialNo: string;
  machineName: string;
  machineTypeId: number;
  machineType: string;
  description: string | null;
  machineStatus: string;
  repairStatus: string;
};