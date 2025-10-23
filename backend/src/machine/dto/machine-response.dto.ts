export type MachineResponseDto = {
  machineId: number;
  serialNo: string;
  machineName: string;
  machineType: string;
  description: string | null;
  machineStatus: string;
  repairStatus: string;
};