'use client';
import MaintenanceReport from "@/app/components/papers/maintenancereport";

export default function Page() {
  const dummyData = {
    requester: "นายสมชาย ผลิตดี",
    operator: "นางสาววิภา ซ่อมไว",
    department: "ฝ่ายผลิต",
    date: "2025-09-26",
    repairRequest: {
      id: 1,
      tasks: [
        {
          name: "เปลี่ยนสายพาน",
          technician: "ช่าง กิตติ",
          machine: { name: "เครื่องอัดเม็ด", model: "MD-200" },
          details: "ถอดสายพานเก่าออก และใส่สายพานใหม่",
        },
        {
          name: "เช็กระบบไฟ",
          technician: "ช่าง วสันต์",
          machine: { name: "เครื่องผสม", model: "MX-100" },
          details: "ตรวจสอบสายไฟและวงจร",
        },
      ],
    },
    requestDocs: [
      {
        type: "เบิก" as const,
        docNo: "REQ-2025-001",
        date: "2025-09-20",
      },
      {
        type: "ซื้อ" as const,
        docNo: "PUR-2025-002",
        date: "2025-09-21",
      },
    ],
    description: "การซ่อมใช้เวลารวม 5 ชั่วโมง มีการทดสอบเครื่องจักรแล้ว ทำงานได้ตามปกติ",
  };

  return <MaintenanceReport {...dummyData} />;
}