    "use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";

type Part = {
  id: string;
  name: string;
  qty: number;
};

type PartRequest = {
  id: number;
  requestedBy: string;
  approvedBy?: string;
  status: number ;
  requestDate: string;
  taskNo: string;
  repairRequestId: string;
  operatedBy: string;
  parts: Part[];
};

const mockPurchases: PartRequest[] = [
  {
    id: 101,
    requestedBy: "Emily Carter",
    status: 0,
    requestDate: "2024-03-01",
    taskNo: "T-101",
    repairRequestId: "PUR-001",
    operatedBy: "John Smith",
    parts: [
      { id: "p1", name: "Motor", qty: 2 },
      { id: "p2", name: "Belt", qty: 4 },
    ],
  },
  {
    id: 102,
    requestedBy: "David Lee",
    status: 1,
    requestDate: "2024-03-02",
    taskNo: "T-102",
    repairRequestId: "PUR-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 103,
    requestedBy: "David Lee",
    approvedBy: "Manager A",
    status: 2,
    requestDate: "2024-03-02",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 104,
    requestedBy: "Sophia Clark",
    approvedBy: "Manager B",
    status: 3,
    requestDate: "2024-03-03",
    taskNo: "T-103",
    repairRequestId: "REQ-003",
    operatedBy: "Mike Lee",
    parts: [{ id: "p4", name: "Sensor", qty: 2 }],
  },
  {
    id: 105,
    requestedBy: "Olivia Davis",
    approvedBy: "Manager C",
    status: 4,
    requestDate: "2024-03-04",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    operatedBy: "Emma Wilson",
    parts: [
      { id: "p5", name: "Bearing", qty: 3 },
      { id: "p6", name: "Pulley", qty: 1 },
    ],
  },
  {
    id: 106,
    requestedBy: "Olivia Davis",
    approvedBy: "Manager C",
    status: 5,
    requestDate: "2024-03-04",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    operatedBy: "Emma Wilson",
    parts: [
      { id: "p5", name: "Bearing", qty: 3 },
      { id: "p6", name: "Pulley", qty: 1 },
    ],
  },
];


const mockPartRequests: PartRequest[] = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    approvedBy: undefined,
    status: 0,
    requestDate: "2024-03-01",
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
    status: 1,
    requestDate: "2024-03-02",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 3,
    requestedBy: "David Lee",
    approvedBy: "Manager A",
    status: 2,
    requestDate: "2024-03-02",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    operatedBy: "Alice Johnson",
    parts: [{ id: "p3", name: "Gear", qty: 1 }],
  },
  {
    id: 4,
    requestedBy: "Sophia Clark",
    approvedBy: "Manager B",
    status: 3,
    requestDate: "2024-03-03",
    taskNo: "T-103",
    repairRequestId: "REQ-003",
    operatedBy: "Mike Lee",
    parts: [{ id: "p4", name: "Sensor", qty: 2 }],
  },
  {
    id: 5,
    requestedBy: "Olivia Davis",
    approvedBy: "Manager C",
    status: 4,
    requestDate: "2024-03-04",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    operatedBy: "Emma Wilson",
    parts: [
      { id: "p5", name: "Bearing", qty: 3 },
      { id: "p6", name: "Pulley", qty: 1 },
    ],
  },
  {
    id: 6,
    requestedBy: "Olivia Davis",
    approvedBy: "Manager C",
    status: 5,
    requestDate: "2024-03-04",
    taskNo: "T-104",
    repairRequestId: "REQ-004",
    operatedBy: "Emma Wilson",
    parts: [
      { id: "p5", name: "Bearing", qty: 3 },
      { id: "p6", name: "Pulley", qty: 1 },
    ],
  },
];

export default function PartRequestDetailPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader />

      <div className="flex gap-4 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
          {mockPartRequests.map((r) => (
            <PartItem requestedDate={""} key={r.id} {...r} mode="request" role="storage" />
          ))}
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
          {mockPurchases.map((p) => (
            <PartItem requestedDate={""} key={p.id} {...p} mode="purchase" role="storage" />
          ))}
        </div>
      </div>
    </div>
  );
}
