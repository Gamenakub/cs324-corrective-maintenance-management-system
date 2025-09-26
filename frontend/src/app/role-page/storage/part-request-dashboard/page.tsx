"use client";
import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { requestStatusMap } from "@/app/utils/status";

type PartRequest = {
  id: string;
  requestDate: string;
  status: number;
  approvedBy?: string;
  taskNo: string;
  repairRequestId: string;
  requestedBy: string;
  operatedBy: string; // storage staff
  parts: { name: string; qty: number }[];
};

const mockPartRequests: PartRequest[] = [
  {
    id: "PR-001",
    requestDate: "2024-03-01",
    status: 0, // New
    taskNo: "T-101",
    repairRequestId: "REQ-001",
    requestedBy: "Emily Carter",
    operatedBy: "John Smith",
    parts: [
      { name: "Motor", qty: 2 },
      { name: "Belt", qty: 4 },
    ],
  },
  {
    id: "PR-002",
    requestDate: "2024-03-02",
    status: 1, // Approved
    approvedBy: "Manager A",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    requestedBy: "David Lee",
    operatedBy: "Alice Johnson",
    parts: [{ name: "Gear", qty: 1 }],
  },
  {
    id: "PR-003",
    requestDate: "2024-03-03",
    status: 2, // Rejected
    approvedBy: "Manager B",
    taskNo: "T-103",
    repairRequestId: "REQ-003",
    requestedBy: "Sophia Clark",
    operatedBy: "Mike Lee",
    parts: [{ name: "Sensor", qty: 2 }],
  },
  {
    id: "PR-004",
    requestDate: "2024-03-04",
    status: 3, // In Progress
    approvedBy: "Manager C",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    requestedBy: "Olivia Brown",
    operatedBy: "Kevin White",
    parts: [{ name: "Pump", qty: 1 }],
  },
  {
    id: "PR-005",
    requestDate: "2024-03-05",
    status: 4, // Pending Receipt
    approvedBy: "Manager D",
    taskNo: "T-105",
    repairRequestId: "REQ-005",
    requestedBy: "Liam Johnson",
    operatedBy: "Emma Davis",
    parts: [{ name: "Valve", qty: 3 }],
  },
  {
    id: "PR-006",
    requestDate: "2024-03-06",
    status: 5, // Done
    approvedBy: "Manager E",
    taskNo: "T-106",
    repairRequestId: "REQ-006",
    requestedBy: "Noah Wilson",
    operatedBy: "Sophia Miller",
    parts: [{ name: "Bearing", qty: 5 }],
  },
];


export default function PartRequestDashboard() {
  const countByStatus = (status: PartRequest["status"]) =>
    mockPartRequests.filter((r) => r.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader/>

        {/* Summary cards */}
        <div>
          <SummaryCards
          data={mockPartRequests}
          statusMap={requestStatusMap}
          />
        </div>
        {/* Table */}
        <DataTable
          type="partRequest"
          data={mockPartRequests}
          actionHref={(row: PartRequest) =>
            `/role-page/storage/part-request-detail?requestId=${row.id}`
          }
        />
      </main>
    </div>
  );
}
