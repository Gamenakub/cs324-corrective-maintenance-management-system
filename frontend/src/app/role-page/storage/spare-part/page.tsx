'use client';

import React from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { DataTable } from '@/app/components/ui/data-table';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';
import type { SparePart } from '@/app/dto/spare-part.dto';

export default function PartDashboard() {
  const { availableParts, loadingParts, error } = useSparePartList();

  const normalizedParts: (SparePart & { id: string })[] = availableParts.map((p) => ({
    ...p,
    id: p.partId,
  }));

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

        <div className="px-4 pt-4">
          {loadingParts && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลอะไหล่...
            </div>
          )}
          {error && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* ✅ Table */}
        <DataTable
          type="parts"
          data={normalizedParts}
          actionHref={(row) =>
            `/role-page/storage/spare-part/manage/${row.partId}`
          }
        />
      </main>
    </div>
  );
}
