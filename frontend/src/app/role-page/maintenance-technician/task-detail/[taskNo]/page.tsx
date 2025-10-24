'use client';

import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { TaskDetail } from "@/app/components/ui/task-detail";
import { useRepairTaskDetail } from "@/app/hooks/repair-tasks/useRepairTaskDetail";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";
import type { SparePart } from "@/app/dto/spare-part.dto";
import { useSparePartList } from "@/app/hooks/spare-parts/useSparePartList";

export default function Page() {
  const { taskNo } = useParams<{ taskNo: string }>();
  const { task, loading, error } = useRepairTaskDetail(taskNo);
  const { availableParts, loadingParts, error: partError} = useSparePartList();
  
  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!task) return <div className="p-6">ไม่พบข้อมูลงานซ่อม</div>;

  const handleSaveParts = async (taskId: number, selectedParts: SparePart[]) => {
    console.log("🧩 Selected parts for task:", taskId);
    console.table(selectedParts);

    // In the future, this could call:
    // await createPartRequest({ taskId, items: selectedParts });
    // await refetch(); // refresh data after saving parts

    alert(`บันทึกอะไหล่ ${selectedParts.length} รายการสำหรับงานที่ ${taskId} (mock only)`);
  };
  console.log("availble parts:",availableParts)
  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-6xl mx-auto p-6">
        <TaskDetail
          task={task}
          parts={availableParts}
          role="MT"
          onSaveParts={handleSaveParts}
        />
      </div>
    </div>
  );
}
