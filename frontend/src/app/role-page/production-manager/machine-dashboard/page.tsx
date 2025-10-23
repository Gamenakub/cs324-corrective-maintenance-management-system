'use client';
import React from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { machineRepairStatusMap } from '@/app/utils/status-map';
import type { Machine } from '@/app/dto/machine.dto';
import { useMachineList } from '@/app/hooks/machines/useMachineList';

export default function MachineDashboard() {
  const { machines, loading, error } = useMachineList();

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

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

        <SummaryCards
          data={machines}
          statusMap={machineRepairStatusMap}
          statusKey="repairStatus"
        />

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
