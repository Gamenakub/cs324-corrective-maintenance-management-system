'use client';

import { useState } from 'react';
import { useAssignRepairTask } from '../repair-tasks/useCreateRepairTask';

export type RepairRequestAction =
  | 'accept-request'
  | 'dispatch'
  | 'complete'
  | 'accept-result'
  | 'reject-result';

export function useRepairRequestActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { assignRepairTask } = useAssignRepairTask();

  async function performRepairAction(
    action: RepairRequestAction,
    repairRequestId: number,
    payload?: any
  ) {
    if (!repairRequestId) throw new Error('repairRequestId is required');
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      let url = '';
      let method: 'PATCH' | 'POST' = 'PATCH';
      let body: any = null;

      if (action === 'accept-request') {
        url = `${baseUrl}/repair-request/accept-request/${repairRequestId}`;
      } 
      else if (action === 'dispatch') {
        if (!payload || !payload.items?.length) {
          throw new Error('ต้องเลือกช่างและระบุงานก่อนแจกจ่าย');
        }
        await assignRepairTask({
          repairRequestId,
          items: payload.items,
        });
        url = `${baseUrl}/repair-request/dispatch/${repairRequestId}`;
      } 
      else if (action === 'complete') {
        url = `${baseUrl}/repair-request/complete/${repairRequestId}`;
        body = JSON.stringify({
          completed: payload?.completed ?? [],
          notCompleted: payload?.notCompleted ?? [],
        });
      } 
      else if (action === 'accept-result') {
        url = `${baseUrl}/repair-request/accept-result/${repairRequestId}`;
      } 
      else if (action === 'reject-result') {
        url = `${baseUrl}/repair-request/reject-result/${repairRequestId}`;
      }

      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `ไม่สามารถอัปเดตคำขอได้ (${res.status})`);
      }

      const data = await res.json();
      setSuccess(true);
      return data;
    } catch (err: any) {
      console.error('Repair action failed:', err);
      const message = err.message || 'เกิดข้อผิดพลาดในการอัปเดตคำขอ';
      setError(message);
      alert(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { performRepairAction, loading, error, success };
}
