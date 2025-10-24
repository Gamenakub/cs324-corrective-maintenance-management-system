'use client';

import { RepairTaskStatus } from '@/app/enum/repair-task-status.enum';
import { useEffect, useState } from 'react';

export type RepairTask = {
  taskNo: number;
  repairRequestId: number;
  technicianId: string;
  taskStatus: RepairTaskStatus;
  startTime: string | null;
  endTime: string | null;
  machine: {
    machineId: number;
    serialNo: string;
    description: string | null;
    expectedDate: string | null;
    machineName: string;
  } | null;
};

export function useRepairTaskList() {
  const [tasks, setTasks] = useState<RepairTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchTasks() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/repair-task/my-task`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          },
        );

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `Fetch failed: ${res.status}`);
        }

        const data = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];
        console.log(items)

        if (alive) setTasks(items);
      } catch (e: any) {
        if (alive) setError(e?.message ?? 'โหลดข้อมูลงานซ่อมไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchTasks();
    return () => {
      alive = false;
    };
  }, []);

  return { tasks, loading, error };
}
