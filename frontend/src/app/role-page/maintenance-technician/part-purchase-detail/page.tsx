"use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { SparePartPurchase, SparePartPurchaseList } from "@/app/dto/spare-part-purchase.dto";
import { SparePart } from "@/app/dto/spare-part.dto";
import { SparePartRequest, SparePartRequestList } from "@/app/dto/spare-part-request.dto";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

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

// ✅ Dummy Spare Part Requests
const mockPartRequests: SparePartRequest[] = [
  {
    spare_part_request_id: 1,
    request_date: new Date("2024-03-01T08:00:00Z"),
    status: SparePartRequestStatus.NEW,
    requested_by: 101,
    operated_by: 201,
  },
  {
    spare_part_request_id: 2,
    request_date: new Date("2024-03-02T09:00:00Z"),
    status: SparePartRequestStatus.APPROVED,
    requested_by: 102,
    operated_by: 202,
    considered_by: 301,
  },
  {
    spare_part_request_id: 3,
    request_date: new Date("2024-03-03T10:00:00Z"),
    status: SparePartRequestStatus.REJECTED,
    requested_by: 103,
    operated_by: 203,
    considered_by: 302,
    rejected_reason: "Part not in stock",
  },
  {
    spare_part_request_id: 4,
    request_date: new Date("2024-03-04T11:00:00Z"),
    status: SparePartRequestStatus.IN_PROGRESS,
    requested_by: 104,
    operated_by: 204,
    considered_by: 303,
  },
  {
    spare_part_request_id: 5,
    request_date: new Date("2024-03-05T12:00:00Z"),
    status: SparePartRequestStatus.PENDING_RECEIPT,
    requested_by: 105,
    operated_by: 205,
    considered_by: 304,
  },
  {
    spare_part_request_id: 6,
    request_date: new Date("2024-03-06T13:00:00Z"),
    status: SparePartRequestStatus.DONE,
    requested_by: 106,
    operated_by: 206,
    considered_by: 305,
  },
];

// ✅ Dummy Request–Part Mapping
const mockPartRequestLists: SparePartRequestList[] = [
  { spare_part_request_id: 1, part_id: 1, quantity: 2 },
  { spare_part_request_id: 1, part_id: 2, quantity: 4 },
  { spare_part_request_id: 2, part_id: 3, quantity: 1 },
  { spare_part_request_id: 3, part_id: 4, quantity: 2 },
  { spare_part_request_id: 4, part_id: 5, quantity: 3 },
  { spare_part_request_id: 5, part_id: 6, quantity: 1 },
  { spare_part_request_id: 6, part_id: 7, quantity: 20 },
  { spare_part_request_id: 6, part_id: 8, quantity: 40 },
];

export default function PartRequestDetailPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="flex gap-8 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
          {mockPartRequests.map((pr) => {
            const parts = mockPartRequestLists
              .filter((pl) => pl.spare_part_request_id === pr.spare_part_request_id)
              .map((pl) => {
                const part = mockSpareParts.find((sp) => sp.part_id === `P-00${pl.part_id}`);
                return {
                  id: part?.part_id ?? String(pl.part_id),
                  name: part?.part_name ?? "Unknown Part",
                  qty: pl.quantity,
                };
              });

            return (
              <PartItem
                key={pr.spare_part_request_id}
                id={pr.spare_part_request_id}
                requestedBy={`User-${pr.requested_by}`}
                status={pr.status}
                requestedDate={pr.request_date.toISOString()}
                parts={parts}
                mode="request"
                role="maintenance technician"
              />
            );
          })}
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
          {mockPartPurchases.map((p) => {
            const parts = mockPartPurchaseLists
              .filter((pl) => pl.purchase_request_id === p.purchase_request_id)
              .map((pl) => {
                const part = mockSpareParts.find((sp) => sp.part_id === `P-00${pl.part_id}`);
                return {
                  id: part?.part_id ?? String(pl.part_id),
                  name: part?.part_name ?? "Unknown Part",
                  qty: pl.quantity,
                };
              });

            return (
              <PartItem
                key={p.purchase_request_id}
                id={p.purchase_request_id}
                requestedBy={`User-${p.requested_by}`}
                status={p.status}
                requestedDate={p.request_date.toISOString()}
                parts={parts}
                mode="purchase"
                role="maintenance manager"
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
