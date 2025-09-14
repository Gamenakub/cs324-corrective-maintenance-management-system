"use client";
import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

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
        const items: MachineTypeRowFromApi[] = Array.isArray(data) ? data : data.items ?? [];

        const mapped: MachineType[] = items.map((it, idx) => ({
          id: idx + 1,
          typeName: it.machineType,
          partsNeeded: [],
        }));

        if (alive) setMachineTypes(mapped);
      } catch (e: any) {
        if (alive) setError(e?.message ?? "โหลดรายการประเภทเครื่องจักรไม่สำเร็จ");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => { alive = false; };
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ ประเภทเครื่องจักร</span>
          </h1>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          {loading && (
            <div className="p-4 text-gray-600">กำลังโหลดรายการ...</div>
          )}
          {error && (
            <div className="p-4 text-red-600">เกิดข้อผิดพลาด: {error}</div>
          )}
          {!loading && !error && (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="text-left p-3 font-semibold">ID</th>
                  <th className="text-left p-3 font-semibold">Machine Type</th>
                  <th className="text-left p-3 font-semibold">Parts Needed</th>
                  <th className="text-left p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {machineTypes.length > 0 ? (
                  machineTypes.map((m) => (
                    <tr key={`${m.typeName}-${m.id}`} className="border-t">
                      <td className="p-3">{m.id}</td>
                      <td className="p-3">{m.typeName}</td>
                      <td className="p-3">
                        {m.partsNeeded.length > 0 ? m.partsNeeded.join(", ") : "-"}
                      </td>
                      <td className="p-3">
                        <Link
                          href={`/role-page/production-manager/machine-type-detail?id=${encodeURIComponent(m.typeName)}`}
                        >
                          <Button className="text-white bg-blue-400 hover:bg-blue-500">
                            ดูรายละเอียด
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="p-3" colSpan={4}>
                      ไม่มีข้อมูลประเภทเครื่องจักร
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8">
        <Link href="/role-page/production-manager/manage-machinetype">
          <button
            className="flex items-center justify-center bg-green-400 hover:bg-green-500 text-white w-14 h-14 rounded-full shadow-lg p-0"
            style={{ minWidth: 0 }}
          >
            <Add className="w-6 h-6" />
          </button>
        </Link>
      </div>
    </div>
  );
}
