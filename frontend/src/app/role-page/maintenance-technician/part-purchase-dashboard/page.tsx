"use client";

import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { sparePartPurchaseStatusMap } from "@/app/utils/status-map";
import { useSparePartPurchaseList } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseList";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";

export default function PartRequestDashboard() {
  const { purchases, loading } = useSparePartPurchaseList();
  console.log("purchase list:",purchases)
  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />
        <div className="px-4 pt-4">
          {loading && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลคำขอซื้ออะไหล่...
            </div>
          )}
        </div>

        {/* ✅ Summary cards */}
        <SummaryCards
          data={purchases.map((r) => ({ ...r, status: r.status }))}
          statusMap={sparePartPurchaseStatusMap}
        />

        {/* ✅ Data table */}
        {!loading && (
          <DataTable  
            type="partPurchase"
            data={purchases.map((r) => ({
              id: r.purchaseRequestId,
              requestedBy: r.requestedBy ?? "---",
              parts:
                r.parts?.map((part: any) => ({
                  partName: part.partName,  
                  quantity: part.quantity,
                })) ?? [],
              status:
                (SparePartPurchaseStatus[
                  r.status.toUpperCase() as keyof typeof SparePartPurchaseStatus
                ] ?? SparePartPurchaseStatus.NEW),
            }))}
            actionHref={(row: { id: string | number }) =>
              `/role-page/maintenance-technician/part-purchase-detail/${row.id}`
            }
          />
        )}
      </main>
    </div>
  );
}
