'use client';

import { useEffect, useState } from 'react';

export type StatusLog = {
  logNo: number;
  taskNo: number;
  status: string;
  datetime: string;
  note?: string | null;
};

export function useStatusLogList(taskNo?: number, requestId?: number) {
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchLogs() {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        if (!baseUrl) throw new Error('API URL is not defined in environment');

        const params = new URLSearchParams();
        if (taskNo) params.append('taskNo', String(taskNo));
        if (requestId) params.append('requestId', String(requestId));

        const url = `${baseUrl}/status-log${params.size ? `?${params}` : ''}`;

        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `โหลดข้อมูลสถานะไม่สำเร็จ (${res.status})`);
        }

        const data = await res.json();
        const items = Array.isArray(data) ? data : [];
        if (alive) setLogs(items);
      } catch (err: any) {
        if (alive) setError(err.message ?? 'เกิดข้อผิดพลาดในการโหลดข้อมูลสถานะ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchLogs();
    return () => {
      alive = false;
    };
  }, [taskNo, requestId]);

  return { logs, loading, error };
}
