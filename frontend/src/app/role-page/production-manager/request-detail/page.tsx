'use client';

import { useState } from "react";
import { RequestDetail } from "../../../components/ui/request-detail";
import { PageHeader } from "@/app/components/ui/page-header";

const technicians = [
  { id: 1, name: "นาย ก ช่างไฟ" },
  { id: 2, name: "นางสาว ข ช่างเครื่อง" },
  { id: 3, name: "นาย ค ช่างเชื่อม" },
];

// Dummy data ครอบคลุมทุกสถานะ
const initialRequests = [
  {
    id: 1,
    requestedBy: "Emily Carter",
    repairedBy: "",
    status: 0, // New
    machines: [
      { machineId: 1, description: "Routine maintenance check", deadline: "2024-03-15T10:00:00Z" },
      { machineId: 2, description: "Lubricate conveyor belt", deadline: "2024-03-16T14:00:00Z" },
    ],
  },
  {
    id: 2,
    requestedBy: "David Lee",
    repairedBy: "",
    status: 1, // Accepted
    machines: [
      { machineId: 3, description: "Replace broken belt", deadline: "2024-03-12T09:00:00Z" },
      { machineId: 4, description: "Check motor alignment", deadline: "2024-03-12T15:00:00Z" },
    ],
  },
  {
    id: 3,
    requestedBy: "Sophia Clark",
    repairedBy: "",
    status: 2, // Assigned
    machines: [
      { machineId: 5, description: "Calibrate sensor", deadline: "2024-03-10T11:00:00Z" },
      { machineId: 6, description: "Clean machine parts", deadline: "2024-03-10T14:00:00Z" },
    ],
  },
  {
    id: 4,
    requestedBy: "Michael Brown",
    repairedBy: "",
    status: 3, // In Progress
    machines: [
      { machineId: 7, description: "Fix hydraulic leak", deadline: "2024-03-18T10:00:00Z" },
      { machineId: 8, description: "Replace worn gears", deadline: "2024-03-18T15:00:00Z" },
    ],
  },
  {
    id: 5,
    requestedBy: "Olivia Davis",
    repairedBy: "",
    status: 4, // Waiting for Approve
    machines: [
      { machineId: 9, description: "Upgrade firmware", deadline: "2024-03-20T09:00:00Z" },
      { machineId: 10, description: "Check sensor accuracy", deadline: "2024-03-20T13:00:00Z" },
    ],
  },
  {
    id: 6,
    requestedBy: "James Wilson",
    repairedBy: "",
    status: 5, // Rework
    machines: [
      { machineId: 11, description: "Redo welding alignment", deadline: "2024-03-22T10:00:00Z" },
      { machineId: 12, description: "Inspect weld quality", deadline: "2024-03-22T14:00:00Z" },
    ],
  },
  {
    id: 7,
    requestedBy: "Emma Johnson",
    repairedBy: "",
    status: 6, // Closed
    machines: [
      { machineId: 13, description: "Final inspection", deadline: "2024-03-25T09:00:00Z" },
      { machineId: 14, description: "Clean and lubricate", deadline: "2024-03-25T12:00:00Z" },
    ],
  },
];

export default function Page() {
  const [requests] = useState(initialRequests);

  return (
    <div className="min-h-screen bg-gray-100 ">
      {/* Header */}
      <PageHeader/>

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
      </div>
    </div>
  );
}
