'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { DataTable } from '@/app/components/ui/data-table';

type SparePart = {
  id: number | string;
  partId: number | string;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
};

type PartsListResponse =
  | SparePart[]
  | {
      items: any[];
      total?: number;
      page?: number;
      pageSize?: number;
    };

export default function PartDashboard() {
  const [parts, setParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const page = 1;
  const pageSize = 200;
  const q = '';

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

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <PageHeader />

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


        {/* Table */}
        <DataTable
          type="parts"
          data={parts}
          actionHref={(row: SparePart) =>
            `/role-page/storage/part-detail?partId=${row.partId}`
          }
        />
      </main>
    </div>
  );
}
/** Normalize ฟิลด์จาก backend ให้เข้ากับ UI */
function normalizePart(x: any): SparePart {
  const partId = x.part_code ?? x.partId ?? x.code ?? `P-${x.part_id ?? x.id}`;
  return {
    id: partId,
    partId: partId,
    partName: x.name ?? x.partName ?? '',
    quantity: x.quantity_stocked ?? x.quantityStocked ?? x.stock ?? 0,
    available: x.quantity_available ?? x.quantityAvailable ?? x.available ?? 0,
    unit: x.unit ?? x.uom ?? 'ชิ้น',
  };
}

