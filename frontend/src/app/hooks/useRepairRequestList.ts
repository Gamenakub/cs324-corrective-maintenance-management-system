'use client';

import { useEffect, useState } from 'react';

export type RepairRequest = {
  repairRequestId: number;
  requestDate: string;
  requestedBy: string;
  requestTo: string;
  status: string;
};

export function useRepairRequestList() {
  const [requests, setRequests] = useState<RepairRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchRequests() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/maintenance-request`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `Fetch failed: ${res.status}`);
        }

        const data = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];

        if (alive) setRequests(items);
      } catch (e: any) {
        if (alive) setError(e?.message ?? 'โหลดข้อมูลคำขอซ่อมไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchRequests();
    return () => {
      alive = false;
    };
  }, []);

  return { requests, loading, error };
}
