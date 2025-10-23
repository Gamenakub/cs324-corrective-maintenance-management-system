'use client';

import { useState } from 'react';

export function useAcceptRepairRequest() {
  const [loading, setLoading] = useState(false);

  async function acceptRepairRequest(repairRequestId: number) {
    if (!repairRequestId) throw new Error('repairRequestId is required');
    setLoading(true);

    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/repair-request/accept-request?repairRequestId=${repairRequestId}`;
      const res = await fetch(url, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `ไม่สามารถยอมรับคำขอได้ (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('Accept repair request failed:', err);
      alert(err.message || 'เกิดข้อผิดพลาดในการยอมรับคำขอซ่อม');
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { acceptRepairRequest, loading };
}
