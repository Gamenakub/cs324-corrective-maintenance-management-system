"use client";
import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { repairStatusMap } from "@/app/utils/status";

type Request = {
  id: string;
  machineId: string;
  description: string;
  requestedBy: string;
  deadline: string;
  status: number;
};

const mockRequests: Request[] = [
  {
    id: "REQ-001",
    machineId: "Injection Molder 3",
    description: "Routine maintenance check",
    requestedBy: "Emily Carter",
    deadline: "2024-03-15",
    status: 0,
  },
  {
    id: "REQ-002",
    machineId: "Assembly Line 1",
    description: "Conveyor belt malfunction",
    requestedBy: "David Lee",
    deadline: "2024-03-10",
    status: 1,
  },
  {
    id: "REQ-003",
    machineId: "Packaging Machine 2",
    description: "Sensor calibration needed",
    requestedBy: "Sophia Clark",
    deadline: "2024-03-05",
    status: 2,
  },
  {
    id: "REQ-004",
    machineId: "Injection Molder 1",
    description: "Hydraulic leak",
    requestedBy: "Michael Brown",
    deadline: "2024-03-01",
    status: 3,
  },
  {
    id: "REQ-005",
    machineId: "Assembly Line 2",
    description: "Motor replacement",
    requestedBy: "Olivia Davis",
    deadline: "2024-02-25",
    status: 4,
  },
  {
    id: "REQ-006",
    machineId: "Assembly Line 2",
    description: "Motor replacement",
    requestedBy: "Olivia Davis",
    deadline: "2024-02-25",
    status: 5,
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
        statusMap={repairStatusMap}
        />

        </div>
        <DataTable
        type="repair"
        data={mockRequests}
        actionHref={(row: Request) =>
          `/role-page/maintenance-manager/request-detail?requestId=${row.id}`
        }
      />
      </main>
    </div>
  );
}
