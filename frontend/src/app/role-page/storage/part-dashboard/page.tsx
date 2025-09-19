'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/app/components/ui/button';
import Add from '@mui/icons-material/Add';
import Link from 'next/link';

type SparePart = {
  partId: number;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
  status: string;
};

type PartsListResponse =
  | SparePart[]
  | {
      items: any[]; // raw from backend
      total?: number;
      page?: number;
      pageSize?: number;
    };

export default function PartDashboard() {
  const [parts, setParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // ถ้ามี search และเพจจริง ให้ผูกกับ state/URLSearchParams ได้
  const page = 1;
  const pageSize = 200;
  const q = ''; // ปรับตามการใช้งานจริง

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr(null);

        const url = new URL(`${process.env.API_URL}/spare-parts`);
        if (q) url.searchParams.set('q', q);
        url.searchParams.set('page', String(page));
        url.searchParams.set('pageSize', String(pageSize));

        const res = await fetch(url.toString(), {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data: PartsListResponse = await res.json();
        if (!alive) return;

        const rawItems = Array.isArray(data) ? data : data.items ?? [];
        const normalized: SparePart[] = rawItems.map(normalizePart);
        setParts(normalized);
      } catch (e: any) {
        if (!alive) return;
        setErr(e?.message ?? 'โหลดข้อมูลอะไหล่ไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [q, page, pageSize]);

  const getStatus = (p: SparePart) => {
    if (p.available === 0) return 'Out of Stock';
    if (p.available < p.quantity / 2) return 'Low Stock';
    return 'Available';
  };

  const countByStatus = (status: 'Available' | 'Low Stock' | 'Out of Stock') =>
    parts.filter((p) => getStatus(p) === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <div className="flex justify-between items-center">
            <h1 className="text-4xl font-bold">
              หัวหน้าฝ่ายคลัง
              <span className="pt-1 ml-2 text-4xl font-normal">/ รายการอะไหล่</span>
            </h1>
          </div>
        </div>

        {/* Loading / Error */}
        <div className="px-4 pt-4">
          {loading && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลอะไหล่...
            </div>
          )}
          {err && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {err}
            </div>
          )}
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Parts</h3>
            <p className="text-2xl font-bold">{parts.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Low Stock</h3>
            <p className="text-2xl font-bold">{countByStatus('Low Stock')}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Available</h3>
            <p className="text-2xl font-bold">{countByStatus('Available')}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4">
          {loading ? (
            <p className="p-4 text-center text-gray-500">Loading...</p>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="text-left p-3 font-semibold">Part ID</th>
                  <th className="text-left p-3 font-semibold">Name</th>
                  <th className="text-left p-3 font-semibold">Quantity Stocked</th>
                  <th className="text-left p-3 font-semibold">Quantity Available</th>
                  <th className="text-left p-3 font-semibold">Unit</th>
                  <th className="text-left p-3 font-semibold">Status</th>
                  <th className="text-left p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((p) => (
                  <tr key={p.partId} className="border-t">
                    <td className="p-3">{p.partId}</td>
                    <td className="p-3">{p.partName}</td>
                    <td className="p-3">{p.quantity}</td>
                    <td className="p-3">{p.available}</td>
                    <td className="p-3">{p.unit}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          getStatus(p) === 'Available'
                            ? 'bg-green-100 text-green-600'
                            : getStatus(p) === 'Low Stock'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {getStatus(p)}
                      </span>
                    </td>
                    <td className="p-3">
                      {/* ใช้ part_id ให้ตรงกับ controller */}
                      <Link href={`/role-page/storage/manage-part?part_id=${p.partId}`}>
                        <Button className="text-white bg-blue-400 hover:bg-blue-500">ดูรายละเอียด</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
                {!loading && parts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-500">
                      ไม่พบข้อมูลอะไหล่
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
        <Link href="/role-page/storage/manage-part">
          <button
            className="flex items-center justify-center bg-green-400 hover:bg-green-500 text-white w-14 h-14 rounded-full shadow-lg p-0"
            style={{ minWidth: '0' }}
          >
            <Add className="w-6 h-6" />
          </button>
        </Link>
      </div>
    </div>
  );
}

/** Normalize ฟิลด์จาก backend ให้เข้ากับ UI */
function normalizePart(x: any): SparePart {
  return {
    partId: x.part_code ?? x.partId ?? x.code ?? `P-${x.part_id ?? x.id}`,
    partName: x.name ?? x.partName ?? '',
    quantity: x.quantity_stocked ?? x.quantityStocked ?? x.stock ?? 0,
    available: x.quantity_available ?? x.quantityAvailable ?? x.available ?? 0,
    unit: x.unit ?? x.uom ?? 'ชิ้น',
    status: x.status
  };
}
