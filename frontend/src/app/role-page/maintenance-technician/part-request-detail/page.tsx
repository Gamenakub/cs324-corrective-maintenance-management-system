"use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";
import type { SparePart } from "@/app/dto/spare-part.dto";
import type { SparePartRequest, SparePartRequestList } from "@/app/dto/spare-part-request.dto";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

// ✅ Dummy Spare Parts (camelCase)
const mockSpareParts: SparePart[] = [
  { partId: "P-001", partName: "Motor", unit: "pcs", quantity: 2, available: 10 },
  { partId: "P-002", partName: "Belt", unit: "pcs", quantity: 4, available: 20 },
  { partId: "P-003", partName: "Gear", unit: "pcs", quantity: 1, available: 15 },
  { partId: "P-004", partName: "Sensor", unit: "pcs", quantity: 2, available: 8 },
  { partId: "P-005", partName: "Bearing", unit: "pcs", quantity: 3, available: 12 },
  { partId: "P-006", partName: "Pulley", unit: "pcs", quantity: 1, available: 5 },
  { partId: "P-007", partName: "Bolt", unit: "pcs", quantity: 20, available: 100 },
  { partId: "P-008", partName: "Nut", unit: "pcs", quantity: 40, available: 200 },
];

// ✅ Dummy Spare Part Requests (camelCase)
const mockPartRequests: SparePartRequest[] = [
  {
    sparePartRequestId: 1,
    requestDate: new Date("2024-03-01T08:00:00Z"),
    status: SparePartRequestStatus.NEW,
    requestedBy: 101,
    operatedBy: 201,
  },
  {
    sparePartRequestId: 2,
    requestDate: new Date("2024-03-02T09:00:00Z"),
    status: SparePartRequestStatus.APPROVED,
    requestedBy: 102,
    operatedBy: 202,
    consideredBy: 301,
  },
  {
    sparePartRequestId: 3,
    requestDate: new Date("2024-03-03T10:00:00Z"),
    status: SparePartRequestStatus.REJECTED,
    requestedBy: 103,
    operatedBy: 203,
    consideredBy: 302,
    rejectReason: "Part not in stock",
  },
  {
    sparePartRequestId: 4,
    requestDate: new Date("2024-03-04T11:00:00Z"),
    status: SparePartRequestStatus.IN_PROGRESS,
    requestedBy: 104,
    operatedBy: 204,
    consideredBy: 303,
  },
  {
    sparePartRequestId: 5,
    requestDate: new Date("2024-03-05T12:00:00Z"),
    status: SparePartRequestStatus.PENDING_RECEIPT,
    requestedBy: 105,
    operatedBy: 205,
    consideredBy: 304,
  },
  {
    sparePartRequestId: 6,
    requestDate: new Date("2024-03-06T13:00:00Z"),
    status: SparePartRequestStatus.DONE,
    requestedBy: 106,
    operatedBy: 206,
    consideredBy: 305,
  },
];

// ✅ Dummy Request–Part Mapping (camelCase)
const mockPartRequestLists: SparePartRequestList[] = [
  { sparePartRequestId: 1, partId: 1, quantity: 2 },
  { sparePartRequestId: 1, partId: 2, quantity: 4 },
  { sparePartRequestId: 2, partId: 3, quantity: 1 },
  { sparePartRequestId: 3, partId: 4, quantity: 2 },
  { sparePartRequestId: 4, partId: 5, quantity: 3 },
  { sparePartRequestId: 5, partId: 6, quantity: 1 },
  { sparePartRequestId: 6, partId: 7, quantity: 20 },
  { sparePartRequestId: 6, partId: 8, quantity: 40 },
];

export default function PartRequestDetailPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader />

      {/* Requests */}
      <div className="flex flex-col gap-4 max-w-7xl mx-auto p-4">
        {mockPartRequests.map((pr) => {
          // join SparePartRequest with SparePartRequestList + SparePart info
          const parts = mockPartRequestLists
            .filter((pl) => pl.sparePartRequestId === pr.sparePartRequestId)
            .map((pl) => {
              const part = mockSpareParts.find(
                (sp) => sp.partId === `P-${String(pl.partId).padStart(3, "0")}`
              );
              return {
                id: part?.partId ?? String(pl.partId),
                name: part?.partName ?? "Unknown Part",
                qty: pl.quantity,
              };
            });

          return (
            <PartItem
              key={pr.sparePartRequestId}
              id={pr.sparePartRequestId}
              requestedBy={`User-${pr.requestedBy}`}
              status={pr.status}
              requestedDate={pr.requestDate.toISOString()}
              parts={parts}
              mode="request"
              role="maintenance technician"
            />
          );
        })}
      </div>
    </div>
  );
}
