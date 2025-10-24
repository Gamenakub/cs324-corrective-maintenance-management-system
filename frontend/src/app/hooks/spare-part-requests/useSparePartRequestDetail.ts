import { SparePartRequest } from "@/app/dto/spare-part-request.dto";
import { useState, useEffect } from "react";

export function useSparePartRequestDetail(sparePartRequestId?: number) {
  const [detail, setDetail] = useState<SparePartRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sparePartRequestId) return;

    let alive = true;

    async function fetchDetail() {
      try {
        setLoading(true);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/spare-part-request/${sparePartRequestId}`,
          {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }
        );

        if (!res.ok)
          throw new Error(`โหลดรายละเอียดใบขออะไหล่ล้มเหลว (${res.status})`);

        const s: any = await res.json();

        const normalized: SparePartRequest = {
          sparePartRequestId: s.spare_part_request_id ?? s.sparePartRequestId,
          requestDate: s.request_date ?? s.requestDate,
          status: s.status,
          requestedBy: s.requested_by ?? s.requestedBy,
          approvedBy: s.considered_by ?? s.approvedBy ?? null,
          taskNo: s.task_no ?? s.taskNo,
          repairRequestId: s.repair_request_id ?? s.repairRequestId,
          items: (s.items ?? []).map((i: any) => ({
            partId: i.part_id ?? i.partId,
            partName: i.part_name ?? i.partName,
            quantity: i.quantity,
          })),
          purchaseRequests: (s.purchaseRequests ?? []).map((p: any) => ({
            purchaseRequestId: p.purchase_request_id ?? p.purchaseRequestId,
            status: p.status,
            taskNo: p.task_no ?? p.taskNo,
            repairRequestId: p.repair_request_id ?? p.repairRequestId,
            items: (p.items ?? []).map((pi: any) => ({
              partId: pi.part_id ?? pi.partId,
              quantity: pi.quantity,
            })),
          })),
        };

        if (alive) setDetail(normalized);
      } catch (err) {
        console.error("โหลดรายละเอียดใบขออะไหล่ล้มเหลว:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchDetail();
    return () => {
      alive = false;
    };
  }, [sparePartRequestId]);

  return { detail, loading };
}
