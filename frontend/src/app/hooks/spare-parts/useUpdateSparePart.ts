'use client';

import { useState } from 'react';

export interface UpdateSparePartPayload {
  partId?: number;
  partName?: string;
  unit?: string;
  quantity?: number;
  available?: number;
}

export function useUpdateSparePart() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateSparePart = async (partId: string, payload: UpdateSparePartPayload) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/spare-part?part_id=${encodeURIComponent(partId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `อัปเดตอะไหล่ล้มเหลว (${res.status})`);
      }
      setSuccess(true);
      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการอัปเดตอะไหล่');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateSparePart, loading, error, success };
}
