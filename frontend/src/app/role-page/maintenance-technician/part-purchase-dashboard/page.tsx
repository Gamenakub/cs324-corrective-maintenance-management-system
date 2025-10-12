"use client";

import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { DataTable } from "@/app/components/ui/data-table";
import { sparePartPurchaseStatusMap } from "@/app/utils/status-map";
import type {
  SparePartPurchase,
  SparePartPurchaseList,
} from "@/app/dto/spare-part-purchase.dto";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { SparePart } from "@/app/dto/spare-part.dto";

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

// ✅ Dummy Spare Part Purchases
const mockPartPurchases: SparePartPurchase[] = [
  {
    purchase_request_id: 1,
    request_date: new Date("2024-03-01T08:00:00Z"),
    status: SparePartPurchaseStatus.NEW,
    requested_by: 101,
  },
  {
    purchase_request_id: 2,
    request_date: new Date("2024-03-02T09:00:00Z"),
    status: SparePartPurchaseStatus.APPROVED,
    requested_by: 102,
    considered_by: 301,
    remark: "Urgent request",
  },
  {
    purchase_request_id: 3,
    request_date: new Date("2024-03-03T10:00:00Z"),
    status: SparePartPurchaseStatus.REJECTED,
    requested_by: 103,
    considered_by: 302,
    rejected_reason: "Part not in stock",
    remark: "Urgent request",
  },
  {
    purchase_request_id: 4,
    request_date: new Date("2024-03-04T11:00:00Z"),
    status: SparePartPurchaseStatus.IN_PROGRESS,
    requested_by: 104,
    considered_by: 303,
    remark: "Urgent request",
  },
  {
    purchase_request_id: 5,
    request_date: new Date("2024-03-05T12:00:00Z"),
    status: SparePartPurchaseStatus.WAITING_FOR_APPROVAL,
    requested_by: 105,
    considered_by: 304,
  },
  {
    purchase_request_id: 6,
    request_date: new Date("2024-03-06T13:00:00Z"),
    status: SparePartPurchaseStatus.DONE,
    requested_by: 106,
    considered_by: 305,
    remark: "Urgent request",
  },
];

// ✅ Dummy Purchase–Part Mapping
const mockPartPurchaseLists: SparePartPurchaseList[] = [
  { purchase_request_id: 1, part_id: 1, quantity: 2 },
  { purchase_request_id: 1, part_id: 2, quantity: 4 },
  { purchase_request_id: 2, part_id: 3, quantity: 1 },
  { purchase_request_id: 3, part_id: 4, quantity: 2 },
  { purchase_request_id: 4, part_id: 5, quantity: 3 },
  { purchase_request_id: 5, part_id: 6, quantity: 1 },
  { purchase_request_id: 6, part_id: 7, quantity: 20 },
  { purchase_request_id: 6, part_id: 8, quantity: 40 },
];

export default function PartPurchaseDashboard() {
  // ✅ Join purchase + part mapping + part details
  const tableData = mockPartPurchases.map((purchase) => {
    const partItems = mockPartPurchaseLists
      .filter((p) => p.purchase_request_id === purchase.purchase_request_id)
      .map((pl) => {
        const part = mockSpareParts.find(
          (sp) => sp.part_id === `P-${String(pl.part_id).padStart(3, "0")}`
        );
        return part
          ? { name: part.part_name, qty: pl.quantity }
          : { name: "Unknown Part", qty: pl.quantity };
      });

    return {
      id: purchase.purchase_request_id.toString(),
      requestDate: purchase.request_date.toISOString(),
      requestedBy: `User-${purchase.requested_by}`,
      parts: partItems,
      status: purchase.status,
    };
  });

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader />

        {/* ✅ Summary cards */}
        <SummaryCards
          data={mockPartPurchases.map((r) => ({ ...r, status: r.status }))}
          statusMap={sparePartPurchaseStatusMap}
        />

        {/* ✅ Data Table */}
        <DataTable
          type="purchase"
          data={tableData}
          actionHref={(row: { id: string }) =>
            `/role-page/maintenance-technician/part-purchase-detail?purchaseId=${row.id}`
          }
        />
      </main>
    </div>
  );
}
