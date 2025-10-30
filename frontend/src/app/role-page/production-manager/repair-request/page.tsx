'use client';

import React from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { repairRequestStatusMap } from '@/app/utils/status-map';
import { RepairRequestStatus } from '@/app/enum/repair-request-status.enum';
import { useRepairRequestList } from '@/app/hooks/repair-requests/useRepairRequestList';

export default function MaintenanceDashboard() {
  const { requests, loading, error } = useRepairRequestList();

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

        {/* Loading / Error */}
        <div className="px-4 pt-4">
          {loading && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลคำขอซ่อม...
            </div>
          )}
          {error && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* ✅ Summary Cards */}
        <SummaryCards data={requests} statusMap={repairRequestStatusMap} />

        {/* ✅ Data Table */}
        {!loading && !error && (
          <DataTable
            type="repair"
            data={requests.map((r) => ({
              id: r.repairRequestId,
              requestedBy: r.requestedBy,
              requestedTo: r.requestTo,
              requestDate: new Date(r.requestDate).toLocaleDateString('th-TH'),
              status: r.status ?? RepairRequestStatus.NEW,
            }))}
            actionHref={(row: { id: string | number }) =>
              `/role-page/production-manager/repair-request/detail/${row.id}`
            }
          />
        )}
      </main>
    </div>
  );
}
