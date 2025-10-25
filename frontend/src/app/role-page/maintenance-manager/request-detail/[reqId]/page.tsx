'use client';

import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../../components/ui/request-detail";
import { useRepairRequestDetail } from "@/app/hooks/repair-requests/useRepairRequestDetail";
import { useRepairTaskList } from "@/app/hooks/repair-tasks/useRepairTaskList";
import { useEffect } from "react";

export default function Page() {
  const { reqId } = useParams<{ reqId: string }>();
  const { request, machines, technicians, loading, error } = useRepairRequestDetail(reqId);
  const { tasks, loading: taskLoading, error: taskError } = useRepairTaskList(reqId);
  useEffect(() => {
  if (tasks.length > 0) {
    console.log("✅ tasks updated:", tasks);
  }
}, [tasks]);
  if (loading || taskLoading) return <div className="p-6">กำลังโหลด...</div>;
  if (error || taskError)
    return <div className="p-6 text-red-600">{error || taskError}</div>;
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
          tasks={tasks}
          role="MM"
        />
      </div>
    </div>
  );
}
