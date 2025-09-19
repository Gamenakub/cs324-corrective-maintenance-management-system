'use client';

import { useState } from "react";
import { RequestDetail } from "../../../components/ui/request-detail";

const technicians = [
  { id: 1, name: "นาย ก ช่างไฟ" },
  { id: 2, name: "นางสาว ข ช่างเครื่อง" },
  { id: 3, name: "นาย ค ช่างเชื่อม" },
];

const initialRequests = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    status: 6, // Complete
    machines: [
      { machineId: 1, description: "Routine maintenance check", deadline: "2024-03-15T10:00:00Z" },
      { machineId: 2, description: "Lubricate conveyor belt", deadline: "2024-03-16T14:00:00Z" },
    ],
  },
  {
    id: 2,
    requestedBy: "David Lee",
    status: 6, // Complete
    machines: [
      { machineId: 3, description: "Replace broken belt", deadline: "2024-03-12T09:00:00Z" },
      { machineId: 4, description: "Check motor alignment", deadline: "2024-03-12T15:00:00Z" },
    ],
  },
  {
    id: 3,
    requestedBy: "Sophia Clark",
    status: 6, // Complete
    machines: [
      { machineId: 5, description: "Calibrate sensor", deadline: "2024-03-10T11:00:00Z" },
      { machineId: 6, description: "Clean machine parts", deadline: "2024-03-10T14:00:00Z" },
    ],
  },
];

export default function Page() {
  const [requests, setRequests] = useState(initialRequests);

  const allDone = requests.every(req => req.status === 6);

  const handleReportAll = () => {
    setRequests(prev =>
      prev.map(req => ({
        ...req,
        status: 7,
      }))
    );
    alert("รายงานผลทั้งหมดเรียบร้อย");
  };

  return (
    <div className="min-h-screen bg-gray-100 ">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายซ่อมบำรุง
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
            role={"maintenance manager"}
          />
        ))}
      </div>

      {/* ปุ่มรายงานผล (แยกออกมาด้านล่างทั้งหมด) */}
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
