'use client';

import { useParams } from "next/navigation";
import { PageHeader } from "@/app/components/ui/page-header";
import { TaskDetail } from "@/app/components/ui/task-detail";
import { useRepairTaskDetail } from "@/app/hooks/repair-tasks/useRepairTaskDetail";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";
import type { SparePart } from "@/app/dto/spare-part.dto";

export default function Page() {
  const { taskNo } = useParams<{ taskNo: string }>();
  const { task, loading, error } = useRepairTaskDetail(taskNo);
  console.log(task)
  if (loading) return <div className="p-6">กำลังโหลด...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!task) return <div className="p-6">ไม่พบข้อมูลงานซ่อม</div>;

  const handleSaveParts = async (taskNo: number, partsData: SparePart[]) => {
    console.log("💾 Saving parts for task:", taskNo, partsData);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-task/${taskNo}/parts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ parts: partsData }),
      });

      if (!res.ok) throw new Error(`บันทึกอะไหล่ไม่สำเร็จ (${res.status})`);
      alert("บันทึกข้อมูลอะไหล่สำเร็จ");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "ไม่สามารถบันทึกอะไหล่ได้");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-6xl mx-auto p-6">
        <TaskDetail
          task={task}
          machine={task.machine ?? null}
          parts={(task as any).parts ?? []}
          role="MT"
          onSaveParts={handleSaveParts}
        />
      </div>
    </div>
  );
}
