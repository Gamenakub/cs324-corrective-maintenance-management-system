"use client";
import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { repairRequestStatusMap } from "@/app/utils/status-map";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";

const mockMachineReqs: MachineReqList[] = [
  {
    serialNo: "MCH-1001",
    repairRequestId: 1001,
    description: "Routine maintenance check for Injection Molder 3",
    expectedDate: new Date("2024-03-15"),
    Comment: null,
  },
  {
    serialNo: "MCH-2001",
    repairRequestId: 1002,
    description: "Conveyor belt malfunction on Assembly Line 1",
    expectedDate: new Date("2024-03-10"),
    Comment: null,
  },
  {
    serialNo: "MCH-3001",
    repairRequestId: 1003,
    description: "Sensor calibration needed for Packaging Machine 2",
    expectedDate: new Date("2024-03-05"),
    Comment: null,
  },
  {
    serialNo: "MCH-1002",
    repairRequestId: 1004,
    description: "Hydraulic leak on Injection Molder 1",
    expectedDate: new Date("2024-03-01"),
    Comment: null,
  },
  {
    serialNo: "MCH-2002",
    repairRequestId: 1005,
    description: "Motor replacement on Assembly Line 2",
    expectedDate: new Date("2024-02-25"),
    Comment: null,
  },
  {
    serialNo: "MCH-2003",
    repairRequestId: 1006,
    description: "Final inspection on Assembly Line 2",
    expectedDate: new Date("2024-02-28"),
    Comment: null,
  },
];

const mockRequests: RepairRequest[] = [
  {
    repairRequestId: 1001,
    requestDate: new Date("2024-03-01"),
    requestedBy: 1, // user id
    requestTo: 2,   // assigned manager id
    status: RepairRequestStatus.NEW,
  },
  {
    repairRequestId: 1002,
    requestDate: new Date("2024-03-02"),
    requestedBy: 3,
    requestTo: 4,
    status: RepairRequestStatus.ACCEPTED,
  },
  {
    repairRequestId: 1003,
    requestDate: new Date("2024-03-03"),
    requestedBy: 5,
    requestTo: 6,
    status: RepairRequestStatus.ASSIGNED,
  },
  {
    repairRequestId: 1004,
    requestDate: new Date("2024-03-04"),
    requestedBy: 7,
    requestTo: 8,
    status: RepairRequestStatus.IN_PROGRESS,
  },
  {
    repairRequestId: 1005,
    requestDate: new Date("2024-03-05"),
    requestedBy: 9,
    requestTo: 10,
    status: RepairRequestStatus.WAITING_FOR_APPROVAL,
  },
  {
    repairRequestId: 1006,
    requestDate: new Date("2024-03-06"),
    requestedBy: 11,
    requestTo: 12,
    status: RepairRequestStatus.CLOSED,
  },
];

export default function Dashboard() {
  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader />

        {/* Summary cards */}
        <div>
          <SummaryCards
        data={mockRequests}
        statusMap={repairRequestStatusMap}
        />

        </div>
        <DataTable
        type="repair"
        data={mockRequests.map((req) => {
          const machine = mockMachineReqs.find(m => m.repairRequestId === req.repairRequestId);
          return {
            id: req.repairRequestId,
            machineId: machine?.serialNo ?? "-",
            description: machine?.description ?? "-",
            requestedBy: req.requestedBy,
            deadline: machine?.expectedDate?.toLocaleDateString() ?? "-",
            status: req.status,
          };
        })}
        actionHref={(row: { id: string | number }) =>
          `/form/maintenance-report?requestId=${row.id}`
        }
        />
      </main>
    </div>
  );
}
