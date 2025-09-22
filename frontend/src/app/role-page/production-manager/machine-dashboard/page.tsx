'use client';
import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import Link from 'next/link';
import { PageHeader } from '@/app/components/ui/page-header';
import { StatusBadge } from '@/app/components/ui/status-badge';

type Machine = {
  serialNo: string;
  name: string;
  machineType: string;
  description: string;
  status: number; // ✅ keep number
};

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

  const page = 1;
  const pageSize = 200;

  useEffect(() => {
    let alive = true;

    async function fetchMachines() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.API_URL}/machines`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data: MachinesListResponse = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];
        if (!alive) return;

        setMachines(items); // ✅ no conversion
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
  }, [page, pageSize]);

  const countByStatus = (status: number) =>
    machines.filter((m) => m.status === status).length;

  const totalMachines = machines.length;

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

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-700">Total Machines</h3>
            <p className="text-2xl font-bold">{totalMachines}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-700">In Maintenance</h3>
            <p className="text-2xl font-bold">{countByStatus(1)}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-700">Operational</h3>
            <p className="text-2xl font-bold">{countByStatus(0)}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">Serial No</th>
                <th className="text-left p-3 font-semibold">Machine Name</th>
                <th className="text-left p-3 font-semibold">Machine Type</th>
                <th className="text-left p-3 font-semibold">Description</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                machines.map((m) => (
                  <tr key={m.serialNo} className="border-t">
                    <td className="p-3">{m.serialNo}</td>
                    <td className="p-3">{m.name}</td>
                    <td className="p-3">{m.machineType}</td>
                    <td className="p-3">{m.description}</td>
                    <td className="p-3">
                      <StatusBadge type="machine" status={m.status} />
                    </td>
                    <td className="p-3">
                      <Link
                        href={`/role-page/production-manager/manage-machine?serialNo=${encodeURIComponent(
                          m.serialNo,
                        )}`}
                      >
                        <Button className="text-white bg-blue-400 hover:bg-blue-500">
                          ดูรายละเอียด
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              {!loading && machines.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    ไม่พบข้อมูลเครื่องจักร
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
