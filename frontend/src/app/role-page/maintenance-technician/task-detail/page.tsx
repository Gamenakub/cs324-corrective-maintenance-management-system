"use client";

import { useState } from "react";
import { TaskItem, Task, SparePart } from "../../../components/ui/taskdetail";

type Request = {
  id: number;
  requestedBy: string;
  tasks: Task[];
};

export default function TaskDetailPage() {
  const [requests, setRequests] = useState<Request[]>([
    {
      id: 1,
      requestedBy: "David Lee",
      tasks: [
        {
          id: 1,
          status: 0,
          machine: {
            machineId: 101,
            description: "Replace broken belt",
            deadline: "2024-03-12T09:00:00Z",
            spareParts: [],
          },
        },
        {
          id: 2,
          status: 2, // Waiting for approval
          machine: {
            machineId: 102,
            description: "Lubricate gears",
            deadline: "2024-03-15T12:00:00Z",
            spareParts: [{ id: "p1", name: "มอเตอร์ไฟฟ้า", qty: 2, stock: 1 }],
          },
          rejectReason: "จำนวนอะไหล่เกิน stock",
        },
        {
          id: 3,
          status: 4, // Waiting for purchase
          machine: {
            machineId: 103,
            description: "Calibrate sensor",
            deadline: "2024-03-20T10:00:00Z",
            spareParts: [{ id: "p2", name: "สายพาน", qty: 5, stock: 2 }],
          },
          rejectReason: "ขาดอะไหล่ ต้องขอซื้อเพิ่ม",
        },
      ],
    },
  ]);

  const handleAcceptTask = (requestIndex: number, taskIndex: number) => {
    const newRequests = [...requests];
    newRequests[requestIndex].tasks[taskIndex].status = 1;
    setRequests(newRequests);
  };

  const handleSaveParts = (
    requestIndex: number,
    taskIndex: number,
    parts: SparePart[]
  ) => {
    const newRequests = [...requests];
    newRequests[requestIndex].tasks[taskIndex].machine.spareParts = parts;
    setRequests(newRequests);
  };

  const handleRequestParts = (
    requestIndex: number,
    taskIndex: number,
    newStatus: number
  ) => {
    const newRequests = [...requests];
    newRequests[requestIndex].tasks[taskIndex].status = newStatus;
    setRequests(newRequests);
  };

  const handleConfirmReject = (requestIndex: number, taskIndex: number) => {
    const newRequests = [...requests];
    newRequests[requestIndex].tasks[taskIndex].status = 1;
    newRequests[requestIndex].tasks[taskIndex].rejectReason = undefined;
    newRequests[requestIndex].tasks[taskIndex].machine.spareParts = [];
    setRequests(newRequests);
  };

  const handleFinishRepair = (requestIndex: number, taskIndex: number) => {
    const newRequests = [...requests];
    newRequests[requestIndex].tasks[taskIndex].status = 5; // Closed
    setRequests(newRequests);
  };

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            ช่างซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการงานที่ได้รับมอบหมาย</span>
          </h1>
        </div>
      {requests.map((req, rIndex) =>
        req.tasks.map((task, tIndex) => (
          <TaskItem
            key={task.id}
            task={task}
            index={tIndex}
            role="technician"
            onAcceptTask={(taskIndex: number) => handleAcceptTask(rIndex, taskIndex)}
            onSaveParts={(taskIndex: number, parts: SparePart[]) =>
              handleSaveParts(rIndex, taskIndex, parts)
            }
            onRequestParts={(taskIndex: number, newStatus: number) =>
              handleRequestParts(rIndex, taskIndex, newStatus)
            }
            onConfirmReject={(taskIndex: number) =>
              handleConfirmReject(rIndex, taskIndex)
            }
            onFinishRepair={(taskIndex: number) =>
              handleFinishRepair(rIndex, taskIndex)
            }
          />
        ))
      )}
    </div>
  );
}
