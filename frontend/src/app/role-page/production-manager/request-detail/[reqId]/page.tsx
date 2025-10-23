'use client';

import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../../components/ui/request-detail";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { User } from "@/app/dto/user.dto";
import type { SparePart } from "@/app/dto/spare-part.dto";
import { UserStatus } from "@/app/enum/user-status.enum";
import { useRepairRequestDetail } from "@/app/hooks/repair-requests/useRepairRequestDetail";

export default function Page() {
  const { reqId } = useParams<{ reqId: string }>();
  const { request, machines, technicians, loading, error } = useRepairRequestDetail(reqId);
  
  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!request) return <div className="p-6">ไม่พบคำขอซ่อม</div>;
  if (!machines) return <div className="p-6">ไม่พบข้อมูลเครื่องจักร</div>;
  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-6xl mx-auto p-6">
        <RequestDetail
          request={request}
          machines={machines}
          technicians={technicians}
          role="PM"
        />
      </div>
    </div>
  );
}
