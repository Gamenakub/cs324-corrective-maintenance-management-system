'use client';

import { useEffect, useState } from 'react';
import { PurchaseRequest } from '@/app/dto/spare-part-purchase.dto';

export function useSparePartPurchaseList(myOnly: boolean = false) {
  const [purchases, setPurchases] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchPurchases() {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        if (!baseUrl) throw new Error('API URL is not defined in environment');

        const url = myOnly
          ? `${baseUrl}/purchase-request/my-purchase-request`
          : `${baseUrl}/purchase-request`;

        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `โหลดใบสั่งซื้ออะไหล่ล้มเหลว (${res.status})`);
        }

        const data: any[] = await res.json();
        const normalized: PurchaseRequest[] = data.map((p) => ({
          purchaseRequestId: p.purchase_request_id ?? p.purchaseRequestId,
          requestedBy: p.requestedBy ?? p.requested_by,
          taskNo: p.task_no ?? p.taskNo ?? null,
          status: p.status,
          consideredBy: p.considered_by ?? p.consideredBy ?? null,
          rejectedReason: p.rejected_reason ?? p.rejectedReason ?? null,
          requestDate: p.request_date ?? p.requestDate,
          parts: (p.parts ?? p.items ?? []).map((it: any) => ({
            partId: it.part_id ?? it.partId,
            partName: it.part_name ?? it.partName ?? '(unknown)',
            quantity: it.quantity,
          })),
        }));

        if (alive) setPurchases(normalized);
      } catch (err: any) {
        console.error('โหลดใบสั่งซื้ออะไหล่ล้มเหลว:', err);
        if (alive) setError(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchPurchases();
    return () => {
      alive = false;
    };
  }, [myOnly]);

  return { purchases, loading, error };
}
