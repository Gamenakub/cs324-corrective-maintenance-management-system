'use client';
import React, { useEffect } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { machineRepairStatusMap } from '@/app/utils/status-map';
import type { Machine } from '@/app/dto/machine.dto';
import { useMachineList } from '@/app/hooks/machines/useMachineList';

export default function MachineDashboard() {
  const { machines, loading, error } = useMachineList();

  useEffect(() => {
  const timer = setTimeout(() => {
    console.log(machines, loading, error);
  }, 500); // delay 500ms

  return () => clearTimeout(timer); // cleanup on rerender
}, [machines, loading, error]);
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
  (() => {
    // Step 1: Create normalized data
    const mappedData = machines.map((m, index) => {
      const id = m.machineId ?? null; // handle undefined
      const idType = typeof id;

      // Step 2: Debug log for each row
      console.log(`Row ${index + 1}:`, {
        id,
        idType,
        serialNo: m.serialNo,
        machineName: m.machineName,
      });

      return { ...m, id: String(id) }; // still convert for table key consistency
    });

    // Step 3: Log the entire mapped array once
    console.log("✅ Mapped machine data:", mappedData);

    // Step 4: Return your DataTable
    return (
      <DataTable
        type="machine"
        data={mappedData}
        actionHref={(row: { id: string | number }) =>
          `/role-page/production-manager/manage-machine/${row.id}`
        }
      />
    );
  })()
)}

      </main>
    </div>
  );
}
