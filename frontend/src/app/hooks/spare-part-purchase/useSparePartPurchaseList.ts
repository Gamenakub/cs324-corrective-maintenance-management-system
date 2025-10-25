import { useEffect, useState } from "react";
import { PurchaseRequest } from "@/app/dto/spare-part-purchase.dto";

export function   useSparePartPurchaseList() {
  const [purchases, setPurchases] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function fetchPurchases() {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/purchase-request`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error(`โหลดใบสั่งซื้ออะไหล่ล้มเหลว (${res.status})`);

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
            partName: it.part_name ?? it.partName ?? "(unknown)",
            quantity: it.quantity,
          })),
        }));
        
        console.log("Normalized",normalized)
        if (alive) setPurchases(normalized);
      } catch (err) {
        console.error("โหลดใบสั่งซื้ออะไหล่ล้มเหลว:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchPurchases();
    return () => {
      alive = false;
    };
  }, []);

  return { purchases, loading };
}