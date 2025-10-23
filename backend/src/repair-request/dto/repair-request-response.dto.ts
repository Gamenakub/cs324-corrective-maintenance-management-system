import { RepairRequestMachineDto } from "./repair-request-machine.dto";

export type RepairRequestResponseDto = {
  repairRequestId: number;
  requestedBy: string;
  requestTo: string;
  requestDate: string;
  status: string;
  machine?: RepairRequestMachineDto[];
};