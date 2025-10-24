import { useState, useEffect } from "react";

export interface SparePartItem {
  partId: number;
  quantity: number;
}

export interface SparePartRequest {
  sparePartRequestId: number;
  requestDate: string;
  status: string;
  requestedBy: string;
  approvedBy: string | null;
  taskNo: number;
  repairRequestId: number;
  items: SparePartItem[];
}

export function useSparePartRequestList() {
  const [requests, setRequests] = useState<SparePartRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function fetchList() {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part-request`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error(`โหลดข้อมูลใบขออะไหล่ล้มเหลว (${res.status})`);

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
            quantity: i.quantity,
          })),
        }));

        if (alive) setRequests(normalized);
      } catch (err) {
        console.error("โหลดใบขออะไหล่ล้มเหลว:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchList();
    return () => {
      alive = false;
    };
  }, []);

  return { requests, loading };
}
