'use client';

import { useState } from 'react';

export type RepairTaskAction = 'accept' | 'request-spare-part' | 'complete';

export function useRepairTaskAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function performTaskAction(
    action: RepairTaskAction,
    taskNo: number,
    payload?: any
  ) {
    if (!taskNo) throw new Error('taskNo is required');
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      let url = '';
      let method: 'POST' | 'PATCH' = 'PATCH';
      let body: any = null;

      if (action === 'accept') {
        url = `${baseUrl}/repair-task/${taskNo}/accept`;
      } 
      else if (action === 'complete') {
        url = `${baseUrl}/repair-task/${taskNo}/complete`;
        body = JSON.stringify({
          remark: payload.remark.trim(),
        });
      } 
      else if (action === 'request-spare-part') {
        if (!payload?.repairRequestId)
          throw new Error('repairRequestId is required');
        if (!payload?.items?.length)
          throw new Error('ต้องระบุรายการอะไหล่ที่ต้องการขอ');

        url = `${baseUrl}/spare-part-request`;
        method = 'POST';
        body = JSON.stringify({
          taskNo,
          repairRequestId: payload.repairRequestId,
          items: payload.items.map((p: any) => ({
            partId: p.partId,
            quantity: p.quantity,
          })),
        });
      }

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `ไม่สามารถดำเนินการ "${action}" ได้ (${res.status})`);
      }

      const data = await res.json();
      setSuccess(true);
      return data;
    } catch (err: any) {
      console.error('Repair task action failed:', err);
      const message = err.message || 'เกิดข้อผิดพลาดในการดำเนินการงานซ่อม';
      setError(message);
      alert(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { performTaskAction, loading, error, success };
}
