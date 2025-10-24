import { PurchaseRequest } from "@/app/dto/spare-part-purchase.dto";
import { useEffect, useState } from "react";

export function useSparePartPurchaseDetail(purchaseRequestId?: string) {
  const [detail, setDetail] = useState<PurchaseRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!purchaseRequestId) return;
    let alive = true;

    async function fetchDetail() {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/purchase-request/${purchaseRequestId}`,
          {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }
        );

        if (!res.ok)
          throw new Error(`โหลดรายละเอียดใบสั่งซื้ออะไหล่ล้มเหลว (${res.status})`);

        const p: any = await res.json();
        const normalized: PurchaseRequest = {
          purchaseRequestId: p.purchase_request_id ?? p.purchaseRequestId,
          requestedBy: p.requestedBy ?? p.requested_by,
          taskNo: p.task_no ?? p.taskNo ?? null,
          status: p.status,
          consideredBy: p.considered_by ?? p.consideredBy ?? null,
          rejectedReason: p.rejected_reason ?? p.rejectedReason ?? null,
          requestDate: p.request_date ?? p.requestDate,
          parts: (p.parts ?? p.items ?? []).map((it: any) => ({
            partId: it.part_id ?? it.partId,
            partName: it.part_name ?? it.partName ?? "(unknown)",
            quantity: it.quantity,
          })),
          sparePartRequest: p.sparePartRequest
        };
        console.log("normalized:",normalized)
        if (alive) setDetail(normalized);
      } catch (err) {
        console.error("โหลดรายละเอียดใบสั่งซื้ออะไหล่ล้มเหลว:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      alive = false;
    };
  }, [purchaseRequestId]);

  return { detail, loading };
}