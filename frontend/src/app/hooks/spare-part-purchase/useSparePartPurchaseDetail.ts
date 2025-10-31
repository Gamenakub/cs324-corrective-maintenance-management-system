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
        console.log("Fetched spare part purchase data:", p);
        const spr = p.sparePartRequest ?? {};
        const normalized: PurchaseRequest = {
          purchaseRequestId: p.purchase_request_id ?? p.purchaseRequestId,
          requestedBy: p.requested_by ?? p.requestedBy,
          taskNo: p.task_no ?? p.taskNo ?? null,
          status: p.status,
          consideredBy: p.considered_by ?? p.consideredBy ?? null,
          rejectedReason: p.rejected_reason ?? p.rejectedReason ?? null,
          requestDate: p.request_date ?? p.requestDate,
          parts: (p.parts ?? p.items ?? []).map((it: any) => ({
            partId: it.part_id ?? it.partId,
            partName: it.part_name ?? it.partName,
            quantity: it.quantity,
          })),
          remark: p.remark,
          sparePartRequest: {
            sparePartRequestId:
              spr.spare_part_request_id ?? spr.sparePartRequestId ?? null,
            requestDate: spr.request_date ?? spr.requestDate ?? null,
            status: spr.status ?? null,
            requestedBy: spr.requested_by ?? spr.requestedBy ?? null,
            consideredBy: spr.considered_by ?? spr.consideredBy ?? null,
            taskNo: spr.task_no ?? spr.taskNo ?? null,
            repairRequestId: spr.repair_request_id ?? spr.repairRequestId ?? null,
            parts: (spr.items ?? spr.parts ?? []).map((i: any) => ({
              partId: i.part_id ?? i.partId,
              partName: i.part_name ?? i.partName,
              quantity: i.quantity,
            })),
          },
        };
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
