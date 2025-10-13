'use client';

import { useEffect, useState } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../components/ui/request-detail";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import { User } from "@/app/dto/user.dto";
import { UserStatus } from "@/app/enum/user-status.enum";

const technicians: User[] = [
  { user_id: "1", password: "dummy123", name: "นาย ก ช่างไฟ", role: "MT", status: UserStatus.ACTIVE },
  { user_id: "2", password: "dummy123", name: "นางสาว ข ช่างเครื่อง", role: "MT", status: UserStatus.ACTIVE },
  { user_id: "3", password: "dummy123", name: "นาย ค ช่างเชื่อม", role: "MT", status: UserStatus.ACTIVE },
];

export default function Page({ searchParams }: { searchParams?: { requestId?: string } }) {
  const [request, setRequest] = useState<RepairRequest | null>(null);
  const [machines, setMachines] = useState<MachineReqList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestId = searchParams?.requestId ?? "1"; // fallback to 1 for testing

  useEffect(() => {
    async function fetchRequest() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-request/${requestId}`, {
          credentials: "include",
        });

        if (!res.ok) throw new Error(`Failed to fetch request ${requestId}`);

        const data = await res.json();
        setRequest({
          repairRequestId: data.repair_request_id,
          requestedBy: data.requested_by,
          requestTo: data.request_to,
          status: data.status as RepairRequestStatus,
          requestDate: new Date(), // placeholder, or use actual column if exists
        });
        setMachines(data.machines ?? []);
      } catch (err: any) {
        setError(err.message || "ไม่สามารถโหลดคำขอซ่อมได้");
      } finally {
        setLoading(false);
      }
    }

    fetchRequest();
  }, [requestId]);

  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!request) return <div className="p-6">ไม่พบคำขอซ่อม</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <RequestDetail
        request={request}
        machines={machines}
        technicians={technicians}
        role="maintenance manager"
      />
    </div>
  );
}
