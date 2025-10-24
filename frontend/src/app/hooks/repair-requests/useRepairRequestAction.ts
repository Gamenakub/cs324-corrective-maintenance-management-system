'use client';

import { useState } from 'react';
import { useAssignRepairTask } from '../repair-tasks/useCreateRepairTask'; // ✅ import here

/**
 * All backend controller actions (matching your NestJS routes)
 */
export type RepairRequestAction =
  | 'accept-request'
  | 'dispatch-request'
  | 'complete'
  | 'accept-result'
  | 'reject-result';

/**
 * Hook for performing repair request status actions
 */
export function useRepairRequestActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { assignRepairTask } = useAssignRepairTask();

  /**
   * Perform backend PATCH to update repair request status or dispatch tasks
   */
  async function performRepairAction(
    action: RepairRequestAction,
    repairRequestId: number,
    payload?: any, // optional for dispatch
  ) {
    if (!repairRequestId) throw new Error('repairRequestId is required');
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // ✅ If dispatch → create repair tasks first
      if (action === 'dispatch-request') {
        if (!payload || !payload.items?.length) {
          throw new Error('ต้องเลือกช่างและระบุงานก่อนแจกจ่าย');
        }
        await assignRepairTask({
          repairRequestId,
          items: payload.items,
        });
      }

      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      const url = `${baseUrl}/repair-request/${action}/${repairRequestId}`;

      const res = await fetch(url, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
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
