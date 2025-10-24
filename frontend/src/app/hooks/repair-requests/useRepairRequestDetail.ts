'use client';

import { useEffect, useState } from "react";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import { UserStatus } from "@/app/enum/user-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { User } from "@/app/dto/user.dto";

export function useRepairRequestDetail(reqId?: string) {
  const [request, setRequest] = useState<RepairRequest | null>(null);
  const [machines, setMachines] = useState<MachineReqList[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reqId) return;
    let alive = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const [reqRes, techRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-request/${reqId}`, {
            credentials: "include",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/user?role=MT`, {
            credentials: "include",
          }),

        ]);

        if (!reqRes.ok) throw new Error(`โหลดคำขอซ่อมไม่สำเร็จ (${reqRes.status})`);
        if (!techRes.ok) throw new Error(`โหลดรายชื่อช่างไม่สำเร็จ (${techRes.status})`);

        const [reqData, techData] = await Promise.all([
          reqRes.json(),
          techRes.json(),
        ]);
        if (!alive) return;

        setRequest({
          repairRequestId: reqData.repair_request_id ?? reqData.repairRequestId,
          requestedBy: reqData.requested_by ?? reqData.requestedBy,
          requestTo: reqData.request_to ?? reqData.requestTo,
          requestDate: new Date(reqData.request_date ?? reqData.requestDate ?? Date.now()),
          status: (reqData.status ?? RepairRequestStatus.NEW) as RepairRequestStatus,
          machine: reqData.machine,
        });

        setMachines(reqData.machine);

        console.log(reqData.machine);
        
        const rawTechs = Array.isArray(techData.items)
          ? techData.items
          : Array.isArray(techData)
          ? techData
          : [];

        const filteredTechs: User[] = rawTechs
          .filter((t: any) => t.role === "MT")
          .map((t: any) => ({
            userId: String(t.user_id),
            name: t.name,
            role: t.role,
            password: "",
            status: t.status ?? UserStatus.ACTIVE,
          }));

        setTechnicians(filteredTechs);

      } catch (err: any) {
        if (!alive) return;
        setError(err.message || "ไม่สามารถโหลดข้อมูลได้");
      } finally {
        if (alive) setLoading(false);
      }
    }
    loadData();
    return () => {
      alive = false;
    };
  }, [reqId]);

  return { request, machines, technicians, loading, error };
}
