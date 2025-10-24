"use client";

import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { sparePartRequestStatusMap } from "@/app/utils/status-map";
import { useSparePartRequestList } from "@/app/hooks/spare-part-requests/useSparePartRequestList";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

export default function PartRequestDashboard() {
  const { requests, loading } = useSparePartRequestList();

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />
        <div className="px-4 pt-4">
          {loading && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลคำขอเบิกอะไหล่...
            </div>
          )}
        </div>

        {/* ✅ Summary cards */}
        <SummaryCards
          data={requests.map((r) => ({ ...r, status: r.status }))}
          statusMap={sparePartRequestStatusMap}
        />

        {/* ✅ Data table */}
        {!loading && (
          <DataTable
            type="partRequest"
            data={requests.map((r) => ({
              id: r.sparePartRequestId,
              requestedBy: r.requestedBy,
              parts:
                r.parts?.map((item: any) => ({
                  partName: item.partName,
                  quantity: item.quantity,
                })) ?? [],
              status:
                (SparePartRequestStatus[
                  r.status.toUpperCase() as keyof typeof SparePartRequestStatus
                ] ?? SparePartRequestStatus.NEW),
            }))}
            actionHref={(row: { id: string | number }) =>
              `/role-page/maintenance-technician/part-request-detail/${row.id}`
            }
          />
        )}
      </main>
    </div>
  );
}
