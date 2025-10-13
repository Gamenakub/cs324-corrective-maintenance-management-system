'use client';
import { useSearchParams } from "next/navigation";
import PurchaseOrder from "@/app/components/papers/purchaseorder";

export default function PurchaseOrderPage() {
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
            <PurchaseOrder
            purchaser="สมชาย"          // <-- แก้ตรงนี้
            department="ฝ่ายจัดซื้อ"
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
