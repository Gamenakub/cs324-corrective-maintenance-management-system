'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '../../../components/ui/button';
import Add from '@mui/icons-material/Add';
import Link from 'next/link';

type MachineStatus = 'Operational' | 'In Maintenance' | 'Out of Service';

type Machine = {
  serialNo: string;
  machineName: string;
  machineType: string;
  description: string;
  status: MachineStatus;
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

        const normalized = items.map((m) => ({
          ...m,
          status: mapStatus(m.status),
        })) as Machine[];

        setMachines(normalized);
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

  const countByStatus = (status: MachineStatus) =>
    machines.filter((m) => m.status === status).length;

  const totalMachines = machines.length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการเครื่องจักร</span>
          </h1>
        </div>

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
            <p className="text-2xl font-bold">{countByStatus('In Maintenance')}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-700">Operational</h3>
            <p className="text-2xl font-bold">{countByStatus('Operational')}</p>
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
              {!loading && machines.map((m) => (
                <tr key={m.serialNo} className="border-t">
                  <td className="p-3">{m.serialNo}</td>
                  <td className="p-3">{m.machineName}</td>
                  <td className="p-3">{m.machineType}</td>
                  <td className="p-3">{m.description}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        m.status === 'Operational'
                          ? 'bg-green-100 text-green-600'
                          : m.status === 'In Maintenance'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/production-manager/manage-machine/${encodeURIComponent(m.serialNo)}`}>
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

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8">
        <Link href="/role-page/production-manager/manage-machine">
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

/** แปลงสถานะจาก backend ให้เป็น label ที่ UI ใช้ */
function mapStatus(s: any): MachineStatus {
  // รองรับรูปแบบเช่น 'OPERATIONAL' | 'IN_MAINTENANCE' | 'OUT_OF_SERVICE'
  const v = String(s ?? '').trim().toUpperCase();
  if (v === 'OPERATIONAL') return 'Operational';
  if (v === 'IN_MAINTENANCE' || v === 'INMAINTENANCE') return 'In Maintenance';
  if (v === 'OUT_OF_SERVICE' || v === 'OUTOFSERVICE') return 'Out of Service';
  // ถ้า backend ส่งมาตรงตาม UI อยู่แล้ว
  if (s === 'Operational' || s === 'In Maintenance' || s === 'Out of Service') return s;
  // default
  return 'Operational';
}
