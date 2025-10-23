'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../../components/ui/request-detail";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { User } from "@/app/dto/user.dto";
import type { SparePart } from "@/app/dto/spare-part.dto";
import { UserStatus } from "@/app/enum/user-status.enum";

export default function Page() {
  const { reqId } = useParams<{ reqId: string }>();

  const [request, setRequest] = useState<RepairRequest | null>(null);
  const [machines, setMachines] = useState<MachineReqList[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reqId) return;
    let alive = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // ✅ Fetch all data in parallel
        const [reqRes, techRes, partRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/maintenance-request/${reqId}`, {
            credentials: "include",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/user?role=MT`, {
            credentials: "include",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
            credentials: "include",
          }),
        ]);

        if (!reqRes.ok) throw new Error(`โหลดคำขอซ่อมไม่สำเร็จ (${reqRes.status})`);
        if (!techRes.ok) throw new Error(`โหลดรายชื่อช่างไม่สำเร็จ (${techRes.status})`);
        if (!partRes.ok) throw new Error(`โหลดข้อมูลอะไหล่ไม่สำเร็จ (${partRes.status})`);

        const [reqData, techData, partData] = await Promise.all([
          reqRes.json(),
          techRes.json(),
          partRes.json(),
        ]);
        if (!alive) return;

        // ✅ Normalize Repair Request
        setRequest({
          repairRequestId: reqData.repair_request_id ?? reqData.repairRequestId,
          requestedBy: reqData.requested_by ?? reqData.requestedBy,
          requestTo: reqData.request_to ?? reqData.requestTo,
          requestDate: new Date(reqData.request_date ?? reqData.requestDate ?? Date.now()),
          status: (reqData.status ?? RepairRequestStatus.NEW) as RepairRequestStatus,
        });

        // ✅ Machines list
        setMachines(reqData.machines ?? []);

        // ✅ Filter & normalize technicians (MT only)
        const rawTechs = Array.isArray(techData.items)
          ? techData.items
          : Array.isArray(techData)
          ? techData
          : [];
        const filteredTechs: User[] = rawTechs
          .filter((t: any) => t.role === "MT")
          .map((t: any) => ({
            user_id: String(t.user_id),
            name: t.name,
            role: t.role,
            password: "",
            status: t.status ?? UserStatus.ACTIVE,
          }));
        setTechnicians(filteredTechs);

        // ✅ Normalize spare parts
        const rawParts = Array.isArray(partData.items)
          ? partData.items
          : Array.isArray(partData)
          ? partData
          : [];
        const normalizedParts: SparePart[] = rawParts.map((p: any) => ({
          partId: p.part_id ?? p.partId,
          partName: p.part_name ?? p.partName,
          unit: p.unit ?? "",
          available: p.available ?? 0,
          quantity: p.quantity ?? 0,
        }));
        setSpareParts(normalizedParts);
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

  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!request) return <div className="p-6">ไม่พบคำขอซ่อม</div>;

  console.log("Technicians:", technicians);
  console.log("Spare Parts:", spareParts);
  console.log("Machines:", machines);
  console.log("Request:", request);
  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-6xl mx-auto p-6">
        <RequestDetail
          request={request}
          machines={machines}
          technicians={technicians}
          spareParts={spareParts}
          role="maintenance manager"
        />
      </div>
    </div>
  );
}
