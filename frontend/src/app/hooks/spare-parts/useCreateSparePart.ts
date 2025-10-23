'use client';

import { useState } from 'react';

export interface CreateSparePartPayload {
  partId: string;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
}

export function useCreateSparePart() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSparePart = async (payload: CreateSparePartPayload) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `สร้างอะไหล่ล้มเหลว (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการสร้างอะไหล่');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createSparePart, loading, error };
}
