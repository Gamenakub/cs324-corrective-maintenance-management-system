'use client';

import { useState } from 'react';

interface CreateMachinePayload {
  serialNo: string;
  machineName: string;
  description: string;
  machineTypeId: number;
}

export function useCreateMachine() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createMachine = async (payload: CreateMachinePayload) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `สร้างเครื่องจักรล้มเหลว (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการสร้างเครื่องจักร');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createMachine, loading, error };
}
