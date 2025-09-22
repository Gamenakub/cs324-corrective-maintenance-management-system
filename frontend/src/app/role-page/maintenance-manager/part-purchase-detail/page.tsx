"use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";

// part type
type Part = {
  id: string;
  name: string;
  qty: number;
};

// ใช้ int status ตาม statusMap
type PartRequest = {
  id: number;
  requestedBy: string;
  approvedBy?: string;
  status: number; // 0–n
  requestDate: string;
  taskNo: string;
  repairRequestId: string;
  operatedBy: string;
  parts: Part[];
};

// Request demo (status: 0–5)
const mockPartRequests: PartRequest[] = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    approvedBy: undefined,
    status: 0, // New
    requestDate: "2024-03-01T08:00:00Z",
    taskNo: "T-101",
    repairRequestId: "REQ-001",
    operatedBy: "John Smith",
    parts: [
      { id: "p1", name: "Motor", qty: 2 },
      { id: "p2", name: "Belt", qty: 4 },
    ],
  },
  {
    id: 2,
    requestedBy: "David Lee",
    approvedBy: "Manager A",
    status: 1, // Approved
    requestDate: "2024-03-02T09:00:00Z",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 3,
    requestedBy: "Sophia Clark",
    approvedBy: "Manager B",
    status: 2, // Rejected
    requestDate: "2024-03-03T10:00:00Z",
    taskNo: "T-103",
    repairRequestId: "REQ-003",
    operatedBy: "Mike Lee",
    parts: [{ id: "p4", name: "Sensor", qty: 2 }],
  },
  {
    id: 4,
    requestedBy: "Olivia Davis",
    approvedBy: "Manager C",
    status: 3, // In Progress
    requestDate: "2024-03-04T11:00:00Z",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    operatedBy: "Emma Wilson",
    parts: [{ id: "p5", name: "Bearing", qty: 3 }],
  },
  {
    id: 5,
    requestedBy: "James Wilson",
    approvedBy: "Manager D",
    status: 4, // Pending Receipt
    requestDate: "2024-03-05T12:00:00Z",
    taskNo: "T-105",
    repairRequestId: "REQ-005",
    operatedBy: "Sarah Brown",
    parts: [{ id: "p6", name: "Pulley", qty: 1 }],
  },
  {
    id: 6,
    requestedBy: "Emma Johnson",
    approvedBy: "Manager E",
    status: 5, // Done
    requestDate: "2024-03-06T13:00:00Z",
    taskNo: "T-106",
    repairRequestId: "REQ-006",
    operatedBy: "Daniel Green",
    parts: [
      { id: "p7", name: "Bolt", qty: 20 },
      { id: "p8", name: "Nut", qty: 40 },
    ],
  },
];

const mockPurchases: PartRequest[] = [
  {
    id: 101,
    requestedBy: "Emily Carter",
    status: 0, // New
    requestDate: "2024-03-01T08:00:00Z",
    taskNo: "T-201",
    repairRequestId: "PUR-001",
    operatedBy: "John Smith",
    parts: [{ id: "p1", name: "Motor", qty: 2 }],
  },
  {
    id: 102,
    requestedBy: "David Lee",
    status: 1, // Waiting for Approval
    requestDate: "2024-03-02T09:00:00Z",
    taskNo: "T-202",
    repairRequestId: "PUR-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p2", name: "Belt", qty: 4 }],
  },
  {
    id: 103,
    requestedBy: "Sophia Clark",
    status: 2, // Approved
    requestDate: "2024-03-03T10:00:00Z",
    taskNo: "T-203",
    repairRequestId: "PUR-003",
    operatedBy: "Mike Lee",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 104,
    requestedBy: "Olivia Davis",
    status: 3, // Rejected
    requestDate: "2024-03-04T11:00:00Z",
    taskNo: "T-204",
    repairRequestId: "PUR-004",
    operatedBy: "Emma Wilson",
    parts: [{ id: "p4", name: "Sensor", qty: 2 }],
  },
  {
    id: 105,
    requestedBy: "James Wilson",
    status: 4, // In Progress
    requestDate: "2024-03-05T12:00:00Z",
    taskNo: "T-205",
    repairRequestId: "PUR-005",
    operatedBy: "Sarah Brown",
    parts: [{ id: "p5", name: "Bearing", qty: 3 }],
  },
  {
    id: 106,
    requestedBy: "Emma Johnson",
    status: 5, // Done
    requestDate: "2024-03-06T13:00:00Z",
    taskNo: "T-206",
    repairRequestId: "PUR-006",
    operatedBy: "Daniel Green",
    parts: [{ id: "p6", name: "Pulley", qty: 1 }],
  },
];

export default function PartRequestDetailPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader/>

      <div className="flex gap-4 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
          {mockPartRequests.map((r) => (
            <PartItem
              key={r.id}
              id={r.id}
              requestedBy={r.requestedBy}
              status={r.status}
              requestedDate={r.requestDate}
              parts={r.parts}
              mode="request"
              role="maintenance manager"
            />
          ))}
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
          {mockPurchases.map((p) => (
            <PartItem
              key={p.id}
              id={p.id}
              requestedBy={p.requestedBy}
              status={p.status}
              requestedDate={p.requestDate}
              parts={p.parts}
              mode="purchase"
              role="maintenance manager"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
