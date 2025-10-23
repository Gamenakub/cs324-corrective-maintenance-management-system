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
import type { SparePart } from "@/app/dto/spare-part.dto";

// ✅ Dummy Spare Parts (ตาม DTO)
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

// ✅ Dummy Spare Part Purchases (camelCase เหมือน DTO)
const mockPartPurchases: SparePartPurchase[] = [
  {
    purchaseRequestId: 1,
    requestDate: new Date("2024-03-01T08:00:00Z"),
    status: SparePartPurchaseStatus.NEW,
    requestedBy: 101,
  },
  {
    purchaseRequestId: 2,
    requestDate: new Date("2024-03-02T09:00:00Z"),
    status: SparePartPurchaseStatus.APPROVED,
    requestedBy: 102,
    consideredBy: 301,
    remark: "Urgent request",
  },
  {
    purchaseRequestId: 3,
    requestDate: new Date("2024-03-03T10:00:00Z"),
    status: SparePartPurchaseStatus.REJECTED,
    requestedBy: 103,
    consideredBy: 302,
    rejectReason: "Part not in stock",
    remark: "Urgent request",
  },
  {
    purchaseRequestId: 4,
    requestDate: new Date("2024-03-04T11:00:00Z"),
    status: SparePartPurchaseStatus.IN_PROGRESS,
    requestedBy: 104,
    consideredBy: 303,
    remark: "Urgent request",
  },
  {
    purchaseRequestId: 5,
    requestDate: new Date("2024-03-05T12:00:00Z"),
    status: SparePartPurchaseStatus.WAITING_FOR_APPROVAL,
    requestedBy: 105,
    consideredBy: 304,
  },
  {
    purchaseRequestId: 6,
    requestDate: new Date("2024-03-06T13:00:00Z"),
    status: SparePartPurchaseStatus.DONE,
    requestedBy: 106,
    consideredBy: 305,
    remark: "Urgent request",
  },
];

// ✅ Dummy Purchase–Part Mapping (camelCase เหมือน DTO)
const mockPartPurchaseLists: SparePartPurchaseList[] = [
  { purchaseRequestId: 1, partId: 1, quantity: 2 },
  { purchaseRequestId: 1, partId: 2, quantity: 4 },
  { purchaseRequestId: 2, partId: 3, quantity: 1 },
  { purchaseRequestId: 3, partId: 4, quantity: 2 },
  { purchaseRequestId: 4, partId: 5, quantity: 3 },
  { purchaseRequestId: 5, partId: 6, quantity: 1 },
  { purchaseRequestId: 6, partId: 7, quantity: 20 },
  { purchaseRequestId: 6, partId: 8, quantity: 40 },
];

export default function PartPurchaseDashboard() {
  // ✅ Join purchase + part mapping + part details
  const tableData = mockPartPurchases.map((purchase) => {
    const partItems = mockPartPurchaseLists
      .filter((p) => p.purchaseRequestId === purchase.purchaseRequestId)
      .map((pl) => {
        const part = mockSpareParts.find(
          (sp) => sp.partId === `P-${String(pl.partId).padStart(3, "0")}`
        );
        return part
          ? { name: part.partName, qty: pl.quantity }
          : { name: "Unknown Part", qty: pl.quantity };
      });

    return {
      id: purchase.purchaseRequestId.toString(),
      requestDate: purchase.requestDate.toISOString(),
      requestedBy: `User-${purchase.requestedBy}`,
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
