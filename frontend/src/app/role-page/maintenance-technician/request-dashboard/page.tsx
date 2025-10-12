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
    serial_no: "MCH-1001",
    repair_request_id: 1001,
    description: "Routine maintenance check for Injection Molder 3",
    expected_date: new Date("2024-03-15"),
    Comment: null,
  },
  {
    serial_no: "MCH-2001",
    repair_request_id: 1002,
    description: "Conveyor belt malfunction on Assembly Line 1",
    expected_date: new Date("2024-03-10"),
    Comment: null,
  },
  {
    serial_no: "MCH-3001",
    repair_request_id: 1003,
    description: "Sensor calibration needed for Packaging Machine 2",
    expected_date: new Date("2024-03-05"),
    Comment: null,
  },
  {
    serial_no: "MCH-1002",
    repair_request_id: 1004,
    description: "Hydraulic leak on Injection Molder 1",
    expected_date: new Date("2024-03-01"),
    Comment: null,
  },
  {
    serial_no: "MCH-2002",
    repair_request_id: 1005,
    description: "Motor replacement on Assembly Line 2",
    expected_date: new Date("2024-02-25"),
    Comment: null,
  },
  {
    serial_no: "MCH-2003",
    repair_request_id: 1006,
    description: "Final inspection on Assembly Line 2",
    expected_date: new Date("2024-02-28"),
    Comment: null,
  },
];

const mockRequests: RepairRequest[] = [
  {
    repair_request_id: 1001,
    request_date: new Date("2024-03-01"),
    requested_by: 1, // user id
    request_to: 2,   // assigned manager id
    status: RepairRequestStatus.NEW,
  },
  {
    repair_request_id: 1002,
    request_date: new Date("2024-03-02"),
    requested_by: 3,
    request_to: 4,
    status: RepairRequestStatus.ACCEPTED,
  },
  {
    repair_request_id: 1003,
    request_date: new Date("2024-03-03"),
    requested_by: 5,
    request_to: 6,
    status: RepairRequestStatus.ASSIGNED,
  },
  {
    repair_request_id: 1004,
    request_date: new Date("2024-03-04"),
    requested_by: 7,
    request_to: 8,
    status: RepairRequestStatus.IN_PROGRESS,
  },
  {
    repair_request_id: 1005,
    request_date: new Date("2024-03-05"),
    requested_by: 9,
    request_to: 10,
    status: RepairRequestStatus.WAITING_FOR_APPROVAL,
  },
  {
    repair_request_id: 1006,
    request_date: new Date("2024-03-06"),
    requested_by: 11,
    request_to: 12,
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
          const machine = mockMachineReqs.find(m => m.repair_request_id === req.repair_request_id);
          return {
            id: req.repair_request_id,
            machineId: machine?.serial_no ?? "-",
            description: machine?.description ?? "-",
            requestedBy: req.requested_by,
            deadline: machine?.expected_date?.toLocaleDateString() ?? "-",
            status: req.status,
          };
        })}
        actionHref={(row: { id: string | number }) =>
          `/role-page/maintenance-technician/request-detail?requestId=${row.id}`
        }
        />
      </main>
    </div>
  );
}
