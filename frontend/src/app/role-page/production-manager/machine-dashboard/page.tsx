'use client';
import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { machineRepairStatusMap } from '@/app/utils/status-map';
import type { Machine } from '@/app/dto/machine.dto';

type MachinesListResponse =
  | Machine[]
  | {
      items: Machine[];
      total?: number;
      page?: number;
      pageSize?: number;
    };

export default function MachineDashboard() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchMachines() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.API_URL}/machine`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data: MachinesListResponse = await res.json();
        console
        const items = Array.isArray(data) ? data : data.items ?? [];
        if (!alive) return;

        setMachines(items);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? 'โหลดข้อมูลเครื่องจักรไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchMachines();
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
              กำลังโหลดข้อมูลเครื่องจักร...
            </div>
          )}
          {error && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* ✅ Summary cards */}
        <SummaryCards
          data={machines}
          statusMap={machineRepairStatusMap}
          statusKey="repairStatus"
        />


        {/* ✅ Use DataTable */}
        {!loading && (
          <DataTable
            type="machine"
            data={machines.map((m) => ({ ...m, id: m.serialNo }))}
            actionHref={(row: Machine & { id: string }) =>
              `/role-page/production-manager/manage-machine?serialNo=${encodeURIComponent(
                row.serialNo
              )}`
            }
          />
        )}
      </main>
    </div>
  );
}
