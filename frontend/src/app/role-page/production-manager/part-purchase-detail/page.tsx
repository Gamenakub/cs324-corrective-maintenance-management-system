    "use client";

import React from "react";
import { PartItem } from "../../../components/ui/partrequest";

type Part = {
  id: string;
  name: string;
  qty: number;
};

type PartRequest = {
  id: number;
  requestedBy: string;
  approvedBy?: string;
  status: "New" | "Waiting for Approval" | "Approved" | "Rejected" | "Done";
  requestDate: string;
  taskNo: string;
  repairRequestId: string;
  operatedBy: string;
  parts: Part[];
};

const mockPartRequests: PartRequest[] = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    approvedBy: undefined,
    status: "New",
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
    requestedBy: "Emily Carter",
    approvedBy: undefined,
    status: "Waiting for Approval",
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
    id: 3,
    requestedBy: "David Lee",
    approvedBy: "Manager A",
    status: "Approved",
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
    status: "Rejected",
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
    status: "Done",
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
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm mb-4">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ คำขอซื้ออะไหล่</span>
          </h1>
        </div>

      {mockPartRequests.map((pr) => (
        <PartItem
              key={pr.id}
              id={pr.id}
              requestedBy={pr.requestedBy}
              status={pr.status}
              requestedDate={pr.requestDate}
              parts={pr.parts}
              mode="purchase" role={"production manager"}        />
      ))}
    </div>
  );
}
