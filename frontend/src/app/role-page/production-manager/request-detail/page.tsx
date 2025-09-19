'use client';

import { useState } from "react";
import { RequestDetail } from "../../../components/ui/request-detail";

const technicians = [
  { id: 1, name: "นาย ก ช่างไฟ" },
  { id: 2, name: "นางสาว ข ช่างเครื่อง" },
  { id: 3, name: "นาย ค ช่างเชื่อม" },
];

/*
  🔹 ตัวอย่าง dummy data ที่มีทุกสถานะครบ (0–8)

  const dummyRequests = [
    { id: 1, requestedBy: "User A", status: 0, machines: [] }, // New
    { id: 2, requestedBy: "User B", status: 1, machines: [] }, // Accepted
    { id: 3, requestedBy: "User C", status: 2, machines: [] }, // Assigned
    { id: 4, requestedBy: "User D", status: 3, machines: [] }, // In Progress
    { id: 5, requestedBy: "User E", status: 4, machines: [] }, // Waiting for Approve
    { id: 6, requestedBy: "User F", status: 5, machines: [] }, // Rework
    { id: 7, requestedBy: "User G", status: 6, machines: [] }, // Complete
    { id: 8, requestedBy: "User H", status: 7, machines: [] }, // Reported
    { id: 9, requestedBy: "User I", status: 8, machines: [] }, // Closed
  ];
*/

const initialRequests = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    status: 7, // New
    machines: [
      { machineId: 1, description: "Routine maintenance check", deadline: "2024-03-15T10:00:00Z" },
      { machineId: 2, description: "Lubricate conveyor belt", deadline: "2024-03-16T14:00:00Z" },
    ],
  },
  {
    id: 2,
    requestedBy: "David Lee",
    status: 7, // Accepted
    machines: [
      { machineId: 3, description: "Replace broken belt", deadline: "2024-03-12T09:00:00Z" },
      { machineId: 4, description: "Check motor alignment", deadline: "2024-03-12T15:00:00Z" },
    ],
  },
  {
    id: 3,
    requestedBy: "Sophia Clark",
    status: 7, // Assigned
    machines: [
      { machineId: 5, description: "Calibrate sensor", deadline: "2024-03-10T11:00:00Z" },
      { machineId: 6, description: "Clean machine parts", deadline: "2024-03-10T14:00:00Z" },
    ],
  },
  {
    id: 4,
    requestedBy: "Michael Brown",
    status: 7, // In Progress
    machines: [
      { machineId: 7, description: "Fix hydraulic leak", deadline: "2024-03-18T10:00:00Z" },
      { machineId: 8, description: "Replace worn gears", deadline: "2024-03-18T15:00:00Z" },
    ],
  },
  {
    id: 5,
    requestedBy: "Olivia Davis",
    status: 7, // Waiting for Approve
    machines: [
      { machineId: 9, description: "Upgrade firmware", deadline: "2024-03-20T09:00:00Z" },
      { machineId: 10, description: "Check sensor accuracy", deadline: "2024-03-20T13:00:00Z" },
    ],
  },
  {
    id: 6,
    requestedBy: "James Wilson",
    status: 7, // Rework
    machines: [
      { machineId: 11, description: "Redo welding alignment", deadline: "2024-03-22T10:00:00Z" },
      { machineId: 12, description: "Inspect weld quality", deadline: "2024-03-22T14:00:00Z" },
    ],
  },
  {
    id: 7,
    requestedBy: "Emma Johnson",
    status: 7, // Complete
    machines: [
      { machineId: 13, description: "Final inspection", deadline: "2024-03-25T09:00:00Z" },
      { machineId: 14, description: "Clean and lubricate", deadline: "2024-03-25T12:00:00Z" },
    ],
  },
];

export default function Page() {
  const [requests, setRequests] = useState(initialRequests);

  // ✅ เช็คว่าทุก req เป็น Reported
  const allReported = requests.every(req => req.status === 7);

  const handleApprove = () => {
    setRequests(prev => prev.map(req => ({ ...req, status: 8 }))); // Closed
    alert("✅ อนุมัติผลการซ่อมเรียบร้อย");
  };

  const handleReject = () => {
    setRequests(prev => prev.map(req => ({ ...req, status: 5 }))); // Rework
    alert("❌ ปฏิเสธผลการซ่อม");
  };

  return (
    <div className="min-h-screen bg-gray-100 ">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายผลิต
          <span className="pt-1 ml-2 text-4xl font-normal">
            / รายละเอียดคำขอการซ่อมบำรุง
          </span>
        </h1>
      </div>

      {/* Request Details */}
      <div className="mt-6 space-y-6">
        {requests.map(req => (
          <RequestDetail
            key={req.id}
            request={req}
            technicians={technicians}
            role={"production manager"}
          />
        ))}

        {/* ปุ่มตรวจรับผลการซ่อม */}
      {allReported && (
        <div className="mt-8 pb-8 text-center space-y-4">
          <p className="text-lg font-medium text-gray-700">
            ตรวจรับผลการซ่อมหรือไม่?
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={handleApprove}
              className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow"
            >
              อนุมัติ
            </button>
            <button
              onClick={handleReject}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow"
            >
              ปฏิเสธ
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
