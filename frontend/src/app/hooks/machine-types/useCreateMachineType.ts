'use client';

import { useState } from 'react';

export interface CreateMachineTypePayload {
  machineType: string;
  description?: string | null;
  partIds: number[];
}

export function useCreateMachineType() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createMachineType = async (payload: CreateMachineTypePayload) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `สร้างประเภทเครื่องจักรล้มเหลว (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดขณะสร้างประเภทเครื่องจักร');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createMachineType, loading, error };
}
