'use client';

import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { TaskDetail } from "@/app/components/ui/task-detail";
import { useRepairTaskDetail } from "@/app/hooks/repair-tasks/useRepairTaskDetail";
import { useSparePartList } from "@/app/hooks/spare-parts/useSparePartList";

export default function Page() {
  const { taskNo } = useParams<{ taskNo: string }>();
  const { task, loading, error } = useRepairTaskDetail(taskNo);
  console.log("Task Detail:", task, "machineTypeId", task?.machine?.machineTypeId);
  const { availableParts, loadingParts, error: partError} = useSparePartList(task?.machine?.machineTypeId);
  console.log("Available Parts:", availableParts);
  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!task) return <div className="p-6">ไม่พบข้อมูลงานซ่อม</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-6xl mx-auto p-6">
        <TaskDetail
          task={task}
          parts={availableParts}
          role="MT"
        />
      </div>
    </div>
  );
}
