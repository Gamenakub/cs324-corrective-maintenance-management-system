'use client';
import { useSearchParams } from "next/navigation";
import MaintenanceReport from "@/app/components/forms/maintenancereport";

export default function MaintenanceReportPage() {
  const params = useSearchParams();
  const technician = params.get("technician") || "สมชาย";
  const department = params.get("department") || "ฝ่ายซ่อมบำรุง";
  const machine = params.get("machine") || "-";
  const model = params.get("model") || "-";
  const date = params.get("date") || new Date().toLocaleDateString();
  const notes = params.get("notes") || "-";

  // ตัวอย่างอะไหล่ / งานซ่อม
  const parts = [
    { name: "มอเตอร์", issue: "ไม่ทำงาน", action: "เปลี่ยนชุดมอเตอร์", status: "เสร็จแล้ว" },
    { name: "สายพาน", issue: "สึกหรอ", action: "เปลี่ยนสายพาน", status: "เสร็จแล้ว" },
  ];

  return (
     <div className="min-h-screen bg-gray-200 flex justify-center items-start py-10">
      <div className="w-full max-w-3xl">
        <MaintenanceReport
          technician={technician}
          department={department}
          date={date}
          machine={machine}
          model={model}
          parts={parts}
          notes={notes}
        />
      </div>
    </div>
  );
}
