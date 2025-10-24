'use client';

import { useState } from 'react';

export interface AssignRepairTaskPayload {
  repairRequestId: number;
  items: {
    userId: string;
    description?: string;
    startTime?: string;
    machineId: number;
    expectedDate?: string;
  }[];
}

export function useAssignRepairTask() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const assignRepairTask = async (payload: AssignRepairTaskPayload) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-task/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `มอบหมายงานซ่อมล้มเหลว (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการมอบหมายงาน');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { assignRepairTask, loading, error };
}
