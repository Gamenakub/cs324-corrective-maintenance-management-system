'use client';

import { useState } from 'react';

export type SparePartAction =
  | 'approve-spare-part-request'
  | 'reject-spare-part-request'
  | 'receive-spare-part-request'
  | 'operate-spare-part-request'; 

export function useSparePartRequestAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function performSparePartAction(
    action: SparePartAction,
    sparePartRequestId?: number,
    payload?: any
  ) {
    if (
      (action !== 'reject-spare-part-request' && !sparePartRequestId) ||
      (action === 'reject-spare-part-request' && !payload)
    ) {
      throw new Error('ข้อมูลไม่ครบถ้วน');
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      let url = '';
      let method: 'PATCH' = 'PATCH';
      let body: any = null;

      if (action === 'approve-spare-part-request') {
        url = `${baseUrl}/spare-part-request/${sparePartRequestId}/approve`;
      } 
      
      else if (action === 'reject-spare-part-request') {
        if (!payload?.sparePartRequestId || !payload?.rejectReason?.trim()) {
          throw new Error('กรุณาระบุรหัสคำขอและเหตุผลในการปฏิเสธ');
        }
        url = `${baseUrl}/spare-part-request/reject`;
        body = JSON.stringify({
          sparePartRequestId: payload.sparePartRequestId,
          rejectedReason: payload.rejectReason.trim(),
        });
      } 
      
      else if (action === 'receive-spare-part-request') {
        url = `${baseUrl}/spare-part-request/${sparePartRequestId}/receive`;
      }

      else if (action === 'operate-spare-part-request') {
        url = `${baseUrl}/spare-part-request/${sparePartRequestId}/operate`;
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
