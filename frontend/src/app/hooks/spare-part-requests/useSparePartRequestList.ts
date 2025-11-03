import { useEffect, useState } from "react";
import type { SparePartRequest } from "@/app/dto/spare-part-request.dto";

export function useSparePartRequestList(myOnly: boolean = false) {
  const [requests, setRequests] = useState<SparePartRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function fetchRequests() {
      try {
        setLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        if (!baseUrl) throw new Error("API URL is not defined");

        const url = myOnly
          ? `${baseUrl}/spare-part-request/my-spare-part-request`
          : `${baseUrl}/spare-part-request`;

        const res = await fetch(url, {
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
          consideredBy: s.considered_by ?? s.consideredBy ?? null,
          taskNo: s.task_no ?? s.taskNo,
          repairRequestId: s.repair_request_id ?? s.repairRequestId,
          parts: (s.parts ?? []).map((i: any) => ({
            partId: i.part_id ?? i.partId,
            partName: i.part_name ?? i.partName,
            quantity: i.quantity,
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
  }, [myOnly]);

  return { requests, loading };
}
