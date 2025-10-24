'use client';

import React from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { DataTable } from '@/app/components/ui/data-table';
import { repairTaskStatusMap } from '@/app/utils/status-map';
import { RepairTaskStatus } from '@/app/enum/repair-task-status.enum';
import { useRepairTaskList } from '@/app/hooks/repair-tasks/useRepairTaskList';

export default function MaintenanceDashboard() {
  const { tasks, loading, error } = useRepairTaskList();

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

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
        <SummaryCards data={tasks} statusMap={repairTaskStatusMap} />

        {/* ✅ Data Table */}
        {!loading && (
          <DataTable
            type="task"
            data={tasks.map((t) => ({
              id: t.taskNo,
              machineName: t.machine?.machineName ?? '-',
              serialNo: t.machine?.serialNo ?? '-',
              description: t.machine?.description ?? '-',
              expectedDate: t.machine?.expectedDate
                ? new Date(t.machine.expectedDate).toLocaleDateString()
                : '-',
              technicianId: t.technicianId,
              startTime: t.startTime
                ? new Date(t.startTime).toLocaleString()
                : '-',
              status: t.taskStatus ?? RepairTaskStatus.NEW,
            }))}
            actionHref={(row: { id: string | number }) =>
              `/role-page/maintenance-technician/task-detail/${row.id}`
            }
          />
        )}
      </main>
    </div>
  );
}
