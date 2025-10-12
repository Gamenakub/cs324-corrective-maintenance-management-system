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

// ✅ Dummy Spare Parts
const mockSpareParts: SparePart[] = [
  { part_id: "P-001", part_name: "Motor", unit: "pcs", quantity: 2, available: 10 },
  { part_id: "P-002", part_name: "Belt", unit: "pcs", quantity: 4, available: 20 },
  { part_id: "P-003", part_name: "Gear", unit: "pcs", quantity: 1, available: 15 },
  { part_id: "P-004", part_name: "Sensor", unit: "pcs", quantity: 2, available: 8 },
  { part_id: "P-005", part_name: "Bearing", unit: "pcs", quantity: 3, available: 12 },
  { part_id: "P-006", part_name: "Pulley", unit: "pcs", quantity: 1, available: 5 },
  { part_id: "P-007", part_name: "Bolt", unit: "pcs", quantity: 20, available: 100 },
  { part_id: "P-008", part_name: "Nut", unit: "pcs", quantity: 40, available: 200 },
];

// ✅ Dummy Requests
const mockPartRequests: SparePartRequest[] = [
  {
    spare_part_request_id: 1,
    request_date: new Date("2024-03-01"),
    status: SparePartRequestStatus.NEW,
    requested_by: 101,
    operated_by: 201,
    task_no: 101,
    repair_request_id: 1001,
  },
  {
    spare_part_request_id: 2,
    request_date: new Date("2024-03-02"),
    status: SparePartRequestStatus.APPROVED,
    requested_by: 102,
    operated_by: 202,
    task_no: 102,
    repair_request_id: 1002,
    considered_by: 301,
  },
  {
    spare_part_request_id: 3,
    request_date: new Date("2024-03-03"),
    status: SparePartRequestStatus.REJECTED,
    requested_by: 103,
    operated_by: 203,
    task_no: 103,
    repair_request_id: 1003,
    considered_by: 302,
    rejected_reason: "Out of stock",
  },
  {
    spare_part_request_id: 4,
    request_date: new Date("2024-03-04"),
    status: SparePartRequestStatus.IN_PROGRESS,
    requested_by: 104,
    operated_by: 204,
    task_no: 104,
    repair_request_id: 1004,
  },
  {
    spare_part_request_id: 5,
    request_date: new Date("2024-03-05"),
    status: SparePartRequestStatus.PENDING_RECEIPT,
    requested_by: 105,
    operated_by: 205,
    task_no: 105,
    repair_request_id: 1005,
  },
  {
    spare_part_request_id: 6,
    request_date: new Date("2024-03-06"),
    status: SparePartRequestStatus.DONE,
    requested_by: 106,
    operated_by: 206,
    task_no: 106,
    repair_request_id: 1006,
    considered_by: 303,
  },
];

// ✅ Dummy Request–Part Mapping
const mockPartRequestLists: SparePartRequestList[] = [
  { spare_part_request_id: 1, part_id: 1, quantity: 2 },
  { spare_part_request_id: 1, part_id: 2, quantity: 4 },
  { spare_part_request_id: 2, part_id: 3, quantity: 1 },
  { spare_part_request_id: 3, part_id: 4, quantity: 2 },
  { spare_part_request_id: 4, part_id: 5, quantity: 1 },
  { spare_part_request_id: 5, part_id: 6, quantity: 3 },
  { spare_part_request_id: 6, part_id: 7, quantity: 5 },
];

export default function PartRequestDashboard() {
  // ✅ Prepare joined data for DataTable
  const tableData = mockPartRequests.map((req) => {
  const partItems = mockPartRequestLists
    .filter((p) => p.spare_part_request_id === req.spare_part_request_id)
    .map((pl) => {
      const part = mockSpareParts.find(
        (sp) => sp.part_id === `P-${String(pl.part_id).padStart(3, "0")}`
      );
      return part
        ? { name: part.part_name, qty: pl.quantity }
        : { name: "Unknown Part", qty: pl.quantity };
    });

  return {
    id: req.spare_part_request_id.toString(),
    requestDate: req.request_date.toISOString(),
    requestedBy: `User-${req.requested_by}`,
    parts: partItems,
    status: req.status,
  };
});

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

        {/* Summary cards */}
        <SummaryCards
          data={mockPartRequests.map((r) => ({ ...r, status: r.status }))}
          statusMap={sparePartRequestStatusMap}
        />

        {/* Data table */}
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
