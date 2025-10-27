"use client";

import { usePathname } from "next/navigation";

const roleMap: Record<string, string> = {
  "production-manager": "หัวหน้าฝ่ายผลิต",
  "maintenance-technician": "ช่างซ่อมบำรุง",
  "maintenance-manager": "หัวหน้าฝ่ายซ่อมบำรุง",
  "storage": "พนักงานฝ่ายคลัง",
};

const pageMap: Record<string, string> = {
  "request-dashboard": "รายการซ่อมบำรุง",
  "request-detail": "รายละเอียดคำขอซ่อมบำรุง",
  "create-request": "สร้างคำขอแจ้งซ่อม",

  "machine-dashboard": "รายการเครื่องจักร",
  "manage-machine": "จัดการเครื่องจักร",

  "machinetype-dashboard": "ประเภทเครื่องจักร",
  "manage-machinetype": "จัดการประเภทเครื่องจักร",

  "part-purchase-dashboard": "คำขอซื้ออะไหล่",
  "part-purchase-detail": "รายละเอียดคำขอซื้ออะไหล่",

  "part-request-dashboard": "คำขอเบิกอะไหล่",
  "part-request-detail": "รายละเอียดคำขอเบิกอะไหล่",

  "technician-dashboard": "รายการช่างซ่อมบำรุง",
  "manage-technician":"จัดการช่างซ่อมบำรุง",

  "task-dashboard": "งานซ่อมบำรุง",
  "task-detail": "รายละเอียดงานซ่อมบำรุง",

  "part-dashboard": "รายการอะไหล่",
};


export function PageHeader() {
  const pathname = usePathname(); 
  const segments = pathname.split("/").filter(Boolean);

  const roleKey = segments[1];   // เช่น "maintenance-manager"
  const pageKey = segments[2];   // เช่น "request-dashboard" หรือ "request-detail"
  const id = segments[3];        // เช่น "123" (optional)

  const roleLabel = roleMap[roleKey] || "";
  const pageLabel = pageMap[pageKey] || "";

  return (
    <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm print:hidden">
      <h1 className="text-4xl font-bold">
        {roleLabel}
        {pageLabel && (
          <span className="pt-1 ml-2 text-4xl font-normal">
            / {pageLabel}
          </span>
        )}
        {id && (
          <span className="pt-1 ml-2 text-3xl font-light text-gray-500">
            #{id}
          </span>
        )}
      </h1>
    </div>
  );
}
