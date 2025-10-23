"use client";

import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { sparePartRequestStatusMap } from "@/app/utils/status-map";
import type {
  SparePartRequest,
  SparePartRequestList,
} from "@/app/dto/spare-part-request.dto";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import type { SparePart } from "@/app/dto/spare-part.dto";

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

// ✅ Dummy Requests (camelCase)
const mockPartRequests: SparePartRequest[] = [
  {
    sparePartRequestId: 1,
    requestDate: new Date("2024-03-01"),
    status: SparePartRequestStatus.NEW,
    requestedBy: 101,
    operatedBy: 201,
    taskNo: 101,
    repairRequestId: 1001,
  },
  {
    sparePartRequestId: 2,
    requestDate: new Date("2024-03-02"),
    status: SparePartRequestStatus.APPROVED,
    requestedBy: 102,
    operatedBy: 202,
    taskNo: 102,
    repairRequestId: 1002,
    consideredBy: 301,
  },
  {
    sparePartRequestId: 3,
    requestDate: new Date("2024-03-03"),
    status: SparePartRequestStatus.REJECTED,
    requestedBy: 103,
    operatedBy: 203,
    taskNo: 103,
    repairRequestId: 1003,
    consideredBy: 302,
    rejectReason: "Out of stock",
  },
  {
    sparePartRequestId: 4,
    requestDate: new Date("2024-03-04"),
    status: SparePartRequestStatus.IN_PROGRESS,
    requestedBy: 104,
    operatedBy: 204,
    taskNo: 104,
    repairRequestId: 1004,
  },
  {
    sparePartRequestId: 5,
    requestDate: new Date("2024-03-05"),
    status: SparePartRequestStatus.PENDING_RECEIPT,
    requestedBy: 105,
    operatedBy: 205,
    taskNo: 105,
    repairRequestId: 1005,
  },
  {
    sparePartRequestId: 6,
    requestDate: new Date("2024-03-06"),
    status: SparePartRequestStatus.DONE,
    requestedBy: 106,
    operatedBy: 206,
    taskNo: 106,
    repairRequestId: 1006,
    consideredBy: 303,
  },
];

// ✅ Dummy Request–Part Mapping (camelCase)
const mockPartRequestLists: SparePartRequestList[] = [
  { sparePartRequestId: 1, partId: 1, quantity: 2 },
  { sparePartRequestId: 1, partId: 2, quantity: 4 },
  { sparePartRequestId: 2, partId: 3, quantity: 1 },
  { sparePartRequestId: 3, partId: 4, quantity: 2 },
  { sparePartRequestId: 4, partId: 5, quantity: 1 },
  { sparePartRequestId: 5, partId: 6, quantity: 3 },
  { sparePartRequestId: 6, partId: 7, quantity: 5 },
];

export default function PartRequestDashboard() {
  // ✅ Prepare joined data for DataTable
  const tableData = mockPartRequests.map((req) => {
    const partItems = mockPartRequestLists
      .filter((p) => p.sparePartRequestId === req.sparePartRequestId)
      .map((pl) => {
        const part = mockSpareParts.find(
          (sp) => sp.partId === `P-${String(pl.partId).padStart(3, "0")}`
        );
        return part
          ? { name: part.partName, qty: pl.quantity }
          : { name: "Unknown Part", qty: pl.quantity };
      });

    return {
      id: req.sparePartRequestId.toString(),
      requestDate: req.requestDate.toISOString(),
      requestedBy: `User-${req.requestedBy}`,
      parts: partItems,
      status: req.status,
    };
  });

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

        {/* ✅ Summary cards */}
        <SummaryCards
          data={mockPartRequests.map((r) => ({ ...r, status: r.status }))}
          statusMap={sparePartRequestStatusMap}
        />

        {/* ✅ Data table */}
        <DataTable
          type="partRequest"
          data={tableData}
          actionHref={(row: { id: string }) =>
            `/role-page/maintenance-technician/part-request-detail?requestId=${row.id}`
          }
        />
      </main>
    </div>
  );
}
