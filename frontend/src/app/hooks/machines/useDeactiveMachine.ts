'use client';

import { useState } from 'react';

export function useDeactivateMachine() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deactivateMachine = async (machineId: number) => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/machine/${machineId}/deactive`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'ไม่สามารถปิดการใช้งานเครื่องจักรได้');
      }

      return true;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deactivateMachine, loading, error };
}