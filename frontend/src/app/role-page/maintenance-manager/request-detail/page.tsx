'use client';

import { useState } from "react";
import { RequestDetail } from "../../../components/ui/request-detail";
import { PageHeader } from "@/app/components/ui/page-header";

const technicians = [
  { id: 1, name: "นาย ก ช่างไฟ" },
  { id: 2, name: "นางสาว ข ช่างเครื่อง" },
  { id: 3, name: "นาย ค ช่างเชื่อม" },
];

// ✅ สร้าง dummy requests ครบทุกสถานะ
const generateDummyRequests = () => [
  {
    id: 1,
    requestedBy: "Alice",
    repairedBy: "",
    status: 0, // New
    machines: [
      { machineId: 1, description: "ตรวจสอบระบบไฟฟ้า", deadline: "2024-03-20T09:00:00Z" },
    ],
  },
  {
    id: 2,
    requestedBy: "Bob",
    repairedBy: "",
    status: 1, // Accepted
    machines: [
      { machineId: 2, description: "ตรวจสอบสายพาน", deadline: "2024-03-21T10:00:00Z" },
    ],
  },
  {
    id: 3,
    requestedBy: "Charlie",
    repairedBy: "นาย ก ช่างไฟ",
    status: 2, // Assigned
    machines: [
      { machineId: 3, description: "เปลี่ยนฟิวส์", deadline: "2024-03-22T13:00:00Z", selectedTech: "1" },
    ],
  },
  {
    id: 4,
    requestedBy: "David",
    repairedBy: "นางสาว ข ช่างเครื่อง",
    status: 3, // In Progress
    machines: [
      { machineId: 4, description: "ปรับตั้งมอเตอร์", deadline: "2024-03-23T15:00:00Z", selectedTech: "2" },
    ],
  },
  {
    id: 5,
    requestedBy: "Eva",
    repairedBy: "นาย ค ช่างเชื่อม",
    status: 4, // Waiting for Approve
    machines: [
      { machineId: 5, description: "ตรวจสอบเซนเซอร์", deadline: "2024-03-24T11:00:00Z", selectedTech: "3" },
    ],
  },
  {
    id: 6,
    requestedBy: "Frank",
    repairedBy: "นางสาว ข ช่างเครื่อง",
    status: 5, // Rework
    machines: [
      { machineId: 6, description: "เชื่อมโครงเหล็กใหม่", deadline: "2024-03-25T16:00:00Z", selectedTech: "2" },
    ],
  },
  {
    id: 7,
    requestedBy: "Grace",
    repairedBy: "นาย ก ช่างไฟ",
    status: 6, // Closed
    machines: [
      { machineId: 7, description: "ล้างเครื่องจักร", deadline: "2024-03-26T14:00:00Z", selectedTech: "1" },
    ],
  },
];

export default function Page() {
  const [requests, setRequests] = useState(generateDummyRequests);

  const allDone = requests.every(req => req.status === 6);

  const handleReportAll = () => {
    setRequests(generateDummyRequests()); // ✅ รีเซ็ต dummy data ใหม่
    alert("สร้าง dummy data ครบทุกสถานะเรียบร้อย");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader />

      {/* Request Details */}
      <div className="mt-6 space-y-6">
        {requests.map(req => (
          <RequestDetail
            key={req.id}
            request={req}
            technicians={technicians}
            role={"maintenance manager"}
          />
        ))}
      </div>

      {/* ปุ่มรายงานผล (แสดงเมื่อทุกงาน Closed) */}
      {allDone && (
        <div className="mt-8 pb-8 flex justify-center">
          <button
            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow"
            onClick={handleReportAll}
          >
            รายงานผล
          </button>
        </div>
      )}
    </div>
  );
}
