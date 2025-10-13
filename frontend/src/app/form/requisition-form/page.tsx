
'use client';
import { useSearchParams } from "next/navigation";
import RequisitionForm from "@/app/components/papers/requisitionform";

export default function RequisitionFormPage() {
  const params = useSearchParams();
  const requestId = params.get("requestId") || "000";
  const machine = params.get("machine") || "-";
  const description = params.get("description") || "-";
  const deadline = params.get("deadline") || "-";

  // ตัวอย่างอะไหล่
  const parts = [
    { name: "มอเตอร์", qty: 2 },
    { name: "สายพาน", qty: 4 },
  ];

  return (
    <div className="min-h-screen bg-gray-200 flex justify-center items-start py-10">
        <div className="w-full max-w-3xl">
          <RequisitionForm
            requester="สมชาย"
            department="ฝ่ายผลิต"
            date={new Date().toLocaleDateString()}
            deadline={deadline}
            machine={machine}
            model="Model X"
            parts={parts}
            description={description}
          />
        </div>
    </div>
  );
}
