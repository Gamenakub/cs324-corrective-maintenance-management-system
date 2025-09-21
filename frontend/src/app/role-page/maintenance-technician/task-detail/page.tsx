"use client";

import { useState } from "react";
import { TaskDetail, Task, SparePart } from "../../../components/ui/task-detail";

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
          status: 0, // New
          machine: {
            machineId: 101,
            description: "Replace broken belt",
            deadline: "2024-03-12T09:00:00Z",
            spareParts: [],
          },
        },
        {
          id: 2,
          status: 1, // In Progress
          machine: {
            machineId: 102,
            description: "Lubricate gears",
            deadline: "2024-03-15T12:00:00Z",
            spareParts: [
              { id: "p1", name: "มอเตอร์ไฟฟ้า", qty: 1, stock: 3 },
            ],
          },
        },
        {
          id: 3,
          status: 2, // Waiting for Approval
          machine: {
            machineId: 103,
            description: "Replace filter",
            deadline: "2024-03-18T14:00:00Z",
            spareParts: [
              { id: "p2", name: "สายพาน", qty: 2, stock: 2 },
            ],
          },
        },
        {
          id: 4,
          status: 3, // Waiting for Spare Part
          machine: {
            machineId: 104,
            description: "Check hydraulic pump",
            deadline: "2024-03-20T09:00:00Z",
            spareParts: [
              { id: "p3", name: "เฟือง", qty: 3, stock: 1 },
            ],
          },
        },
        {
          id: 5,
          status: 4, // Waiting for Purchase
          machine: {
            machineId: 105,
            description: "Calibrate sensor",
            deadline: "2024-03-22T11:00:00Z",
            spareParts: [
              { id: "p4", name: "ลูกปืน", qty: 5, stock: 2 },
            ],
          },
          rejectReason: "ขาดอะไหล่ ต้องขอซื้อเพิ่ม",
        },
        {
          id: 6,
          status: 5, // Closed
          machine: {
            machineId: 106,
            description: "Clean air filter",
            deadline: "2024-03-25T08:00:00Z",
            spareParts: [
              { id: "p5", name: "ใบพัด", qty: 1, stock: 1 },
            ],
          },
        },
        {
          id: 7,
          status: 6, // Spare Part Ready (ใหม่ที่เพิ่มมา)
          machine: {
            machineId: 107,
            description: "Tighten conveyor bolts",
            deadline: "2024-03-28T10:00:00Z",
            spareParts: [
              { id: "p6", name: "สกรู", qty: 10, stock: 15 },
            ],
          },
        },
      ],
    },
  ]);


  const handleUpdateStatus = (taskId: number, newStatus: number) => {
    setRequests((prev) =>
      prev.map((req) => ({
        ...req,
        tasks: req.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: newStatus,
                rejectReason: newStatus === 1 ? undefined : t.rejectReason,
              }
            : t
        ),
      }))
    );
  };

  const handleSaveParts = (taskId: number, parts: SparePart[]) => {
    setRequests((prev) =>
      prev.map((req) => ({
        ...req,
        tasks: req.tasks.map((t) =>
          t.id === taskId
            ? { ...t, machine: { ...t.machine, spareParts: parts } }
            : t
        ),
      }))
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
        <h1 className="text-4xl font-bold">
          ช่างซ่อมบำรุง
          <span className="pt-1 ml-2 text-4xl font-normal">
            / รายการงานที่ได้รับมอบหมาย
          </span>
        </h1>
      </div>

      {requests.map((req) =>
        req.tasks.map((task) => (
          <TaskDetail
            key={task.id}
            task={task}
            role="technician"
            onUpdateStatus={handleUpdateStatus}
            onSaveParts={handleSaveParts}
          />
        ))
      )}
    </div>
  );
}
