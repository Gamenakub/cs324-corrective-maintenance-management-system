"use client";
import React, { useState, useEffect } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";

type MachineTypeRowFromApi = {
  machineType: string;
  description?: string | null;
  status?: string;
};

type MachineType = {
  id: number;
  typeName: string;
  partsNeeded: string[];
};

export default function MachineTypeDashboard() {
  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.API_URL}/machine-types`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => "");
          throw new Error(t || `Fetch /machine-types failed with ${res.status}`);
        }

        const data = await res.json();
        const items: MachineTypeRowFromApi[] = Array.isArray(data)
          ? data
          : data.items ?? [];

        const mapped: MachineType[] = items.map((it, idx) => ({
          id: idx + 1,
          typeName: it.machineType,
          partsNeeded: [],
        }));

        if (alive) setMachineTypes(mapped);
      } catch (e: any) {
        if (alive)
          setError(e?.message ?? "โหลดรายการประเภทเครื่องจักรไม่สำเร็จ");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader />

        {/* Error & Loading */}
        {loading && <p className="p-6 text-gray-600">กำลังโหลดรายการ...</p>}
        {error && <p className="p-6 text-red-600">เกิดข้อผิดพลาด: {error}</p>}

        {/* ✅ Use DataTable */}
        {!loading && !error && (
          <DataTable
            type="machineType"
            data={machineTypes}
            actionHref={(row: MachineType) =>
              `/role-page/production-manager/machine-type-detail?id=${encodeURIComponent(
                row.typeName
              )}`
            }
          />
        )}
      </main>
    </div>
  );
}
