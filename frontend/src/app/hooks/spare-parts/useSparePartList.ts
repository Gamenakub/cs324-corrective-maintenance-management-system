'use client';

import { useEffect, useState } from 'react';

export type SparePart = {
  partId: string;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
};

export function useSparePartList() {
  const [availableParts, setAvailableParts] = useState<SparePart[]>([]);
  const [loadingParts, setLoadingParts] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchParts() {
      try {
        setLoadingParts(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `โหลดข้อมูลชิ้นส่วนไม่สำเร็จ (${res.status})`);
        }

        const data = await res.json();
        const items: SparePart[] = Array.isArray(data) ? data : data.items ?? [];

        if (alive) setAvailableParts(items);
      } catch (e: any) {
        if (alive) setError(e.message ?? 'ไม่สามารถโหลดข้อมูลชิ้นส่วน');
      } finally {
        if (alive) setLoadingParts(false);
      }
    }

    fetchParts();
    return () => {
      alive = false;
    };
  }, []);

  return { availableParts, loadingParts, error };
}
