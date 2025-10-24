'use client';

import { useState } from 'react';

export type SparePartAction =
  | 'receive-spare-part'
  | 'approve-spare-part'
  | 'reject-spare-part';

export function useSparePartRequestAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function performSparePartAction(
    action: SparePartAction,
    sparePartRequestId: number,
    payload?: any
  ) {
    if (!sparePartRequestId) throw new Error('sparePartRequestId is required');
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      let url = '';
      let method: 'PATCH' = 'PATCH';
      let body: any = null;

      if (action === 'receive-spare-part') {
        url = `${baseUrl}/spare-part-request/receive`;
        body = JSON.stringify(sparePartRequestId);
      }

      else if (action === 'approve-spare-part') {
        url = `${baseUrl}/spare-part-request/approve`;
        body = JSON.stringify({
          sparePartRequestId,
        });
      }

      else if (action === 'reject-spare-part') {
        if (!payload?.rejectReason?.trim()) {
          throw new Error('กรุณาระบุเหตุผลในการปฏิเสธ');
        }
        url = `${baseUrl}/spare-part-request/reject`;
        body = JSON.stringify({
          sparePartRequestId,
          rejectReason: payload.rejectReason.trim(),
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
      console.error('Spare part request action failed:', err);
      const message = err.message || 'เกิดข้อผิดพลาดในการอัปเดตสถานะคำขออะไหล่';
      setError(message);
      alert(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { performSparePartAction, loading, error, success };
}
