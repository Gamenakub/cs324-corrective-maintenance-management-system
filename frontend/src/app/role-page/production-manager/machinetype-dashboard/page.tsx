"use client";
import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { useMachineTypeList } from "@/app/hooks/machine-types/useMachineTypeList";
import { MachineType } from "@/app/dto/machine-type.dto";

export default function MachineTypeDashboard() {
  const { machineTypes, loading, error } = useMachineTypeList();

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader />

        {/* Error & Loading */}
        {loading && <p className="p-6 text-gray-600">กำลังโหลดรายการ...</p>}
        {error && <p className="p-6 text-red-600">เกิดข้อผิดพลาด: {error}</p>}

        {/* DataTable */}
        {!loading && !error && (
          <DataTable<MachineType>
            type="machineType"
            data={machineTypes}
            actionHref={(row) =>
              `/role-page/production-manager/machine-type-detail/${encodeURIComponent(
                row.machineType
              )}`
            }
          />

        )}
      </main>
    </div>
  );
}
