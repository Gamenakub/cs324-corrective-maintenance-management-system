'use client';

import { useEffect, useState } from 'react';
import type { SparePart } from '@/app/dto/spare-part.dto';

export function useSparePartDetail(partId?: string) {
  const [part, setPart] = useState<SparePart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!partId) return;

    const fetchPart = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/spare-part/${partId}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          }
        );

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(errText || 'ไม่สามารถดึงข้อมูลอะไหล่ได้');
        }

        const data = await res.json();
        setPart(data);
      } catch (err: any) {
        console.error('❌ useSparePartDetail error:', err);
        setError(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
      } finally {
        setLoading(false);
      }
    };

    fetchPart();
  }, [partId]);

  return { part, loading, error };
}
