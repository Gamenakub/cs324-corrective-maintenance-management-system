'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { repairRequestStatusMap } from '@/app/utils/status-map';
import { RepairRequestStatus } from '@/app/enum/repair-request-status.enum';

type RepairRequest = {
  repairRequestId: number;
  requestDate: string;
  requestedBy: string;
  requestTo: string;
  status: string;
};

export default function MaintenanceDashboard() {
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchRequests() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.API_URL}/maintenance-request`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `Fetch failed: ${res.status}`);
        }

        const data = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];

        if (!alive) return;
        setRequests(items);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? 'โหลดข้อมูลคำขอซ่อมไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchRequests();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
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
        {!loading && (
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
              `/role-page/maintenance-manager/request-detail?requestId=${row.id}`
            }
          />
        )}
      </main>
    </div>
  );
}
