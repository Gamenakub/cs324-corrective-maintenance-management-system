'use client';

import { useState } from 'react';

export interface UpdateMachineTypePayload {
  machineType: string;
  description?: string | null;
  partIds: number[];
}

export function useUpdateMachineType() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateMachineType = async (machineTypeId: number, payload: UpdateMachineTypePayload) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/machine-type/${machineTypeId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `อัปเดตประเภทเครื่องจักรล้มเหลว (${res.status})`);
      }

      setSuccess(true);
      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการอัปเดตประเภทเครื่องจักร');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateMachineType, loading, error, success };
}
