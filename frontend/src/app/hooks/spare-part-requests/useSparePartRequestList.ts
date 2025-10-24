import { useEffect, useState } from "react";
import type { SparePartRequest } from "@/app/dto/spare-part-request.dto";

export function useSparePartRequestList() {
  const [requests, setRequests] = useState<SparePartRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function fetchRequests() {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part-request`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error(`โหลดใบขออะไหล่ล้มเหลว (${res.status})`);

        const data: any[] = await res.json();

        const normalized: SparePartRequest[] = data.map((s) => ({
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
              purchaseRequestId: pi.purchase_request_id ?? pi.purchaseRequestId,
              partId: pi.part_id ?? pi.partId,
              quantity: pi.quantity,
            })),
          })),
        }));

        if (alive) setRequests(normalized);
      } catch (err) {
        console.error("โหลดรายการใบขออะไหล่ล้มเหลว:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchRequests();
    return () => {
      alive = false;
    };
  }, []);

  return { requests, loading };
}
