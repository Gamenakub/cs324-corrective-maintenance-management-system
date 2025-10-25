'use client';

import { useState } from 'react';

export type SparePartPurchaseAction =
  | 'approve-purchase-request'
  | 'reject-purchase-request'
  | 'receive-purchase-request'
  | 'comment-purchase-request';

export function useSparePartPurchaseAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function performPurchaseAction(
    action: SparePartPurchaseAction,
    purchaseRequestId: number,
    payload?: any
  ) {
    if (!purchaseRequestId) throw new Error('purchaseRequestId is required');
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      if (!baseUrl) throw new Error('API URL is not defined in environment');

      let url = '';
      let method: 'PATCH' = 'PATCH';
      let body: any = null;

      if (action === 'approve-purchase-request') {
        url = `${baseUrl}/purchase-request/${purchaseRequestId}/approve`;
      }

      else if (action === 'reject-purchase-request') {
        if (!payload?.rejectReason?.trim()) {
          throw new Error('กรุณาระบุเหตุผลในการปฏิเสธ');
        }
        url = `${baseUrl}/purchase-request/${purchaseRequestId}/reject`;
        body = JSON.stringify({
          rejectReason: payload.rejectReason.trim(),
        });
      }

      else if (action === 'receive-purchase-request') {
        if (!payload?.items?.length) {
          throw new Error('ต้องระบุรายการอะไหล่ที่ได้รับ');
        }
        url = `${baseUrl}/purchase-request/${purchaseRequestId}/receive`;
        body = JSON.stringify({
          items: payload.items,
        });
      }

      else if (action === 'comment-purchase-request') {
        url = `${baseUrl}/purchase-request/${purchaseRequestId}/comment`;
        body = JSON.stringify({
          comment: payload.comment,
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
      console.error('Spare part purchase action failed:', err);
      const message = err.message || 'เกิดข้อผิดพลาดในการอัปเดตสถานะคำขอซื้ออะไหล่';
      setError(message);
      alert(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { performPurchaseAction, loading, error, success };
}
