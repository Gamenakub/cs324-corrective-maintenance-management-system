"use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";

type Part = {
  id: string;
  name: string;
  qty: number;
};

type PartRequest = {
  id: number;
  requestedBy: string;
  approvedBy?: string;
  status: number; // ✅ ใช้ int
  requestDate: string;
  taskNo: string;
  repairRequestId: string;
  operatedBy: string;
  parts: Part[];
};

// ✅ Request demo (status: 0–5)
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

export default function PartRequestDetailPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm mb-4">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายซ่อมบำรุง
          <span className="pt-1 ml-2 text-4xl font-normal">/ คำขอเบิกอะไหล่</span>
        </h1>
      </div>

      {/* Requests */}
      <div className="flex flex-col gap-4 max-w-7xl mx-auto p-4">
        {mockPartRequests.map((pr) => (
          <PartItem
            key={pr.id}
            id={pr.id}
            requestedBy={pr.requestedBy}
            status={pr.status} // ✅ int
            requestedDate={pr.requestDate}
            parts={pr.parts}
            mode="request"
            role="maintenance manager"
          />
        ))}
      </div>
    </div>
  );
}
