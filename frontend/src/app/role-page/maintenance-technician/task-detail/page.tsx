"use client";

import { useState } from "react";
import { TaskDetail } from "../../../components/ui/task-detail";
import { PageHeader } from "@/app/components/ui/page-header";

import type { RepairTask } from "@/app/dto/repair-task.dto";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { Machine } from "@/app/dto/machine.dto";
import type { SparePart } from "@/app/dto/spare-part.dto";

import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";
import { MachineRepairStatus, MachineStatus } from "@/app/enum/machine-status.enum";

export default function TaskDetailPage() {
  // ✅ Dummy Repair Requests
  const [repairRequests] = useState<RepairRequest[]>([
    {
      repairRequestId: 1000,
      requestDate: new Date("2025-03-01"),
      requestedBy: 1,
      requestTo: 2,
      status: RepairRequestStatus.NEW,
    },
    {
      repairRequestId: 1001,
      requestDate: new Date("2025-03-05"),
      requestedBy: 3,
      requestTo: 4,
      status: RepairRequestStatus.IN_PROGRESS,
    },
  ]);

  // ✅ Dummy Repair Tasks
  const [repairTasks, setRepairTasks] = useState<RepairTask[]>([
    {
      taskNo: 1,
      repairRequestId: 1000,
      technicianId: 10,
      taskStatus: RepairTaskStatus.NEW,
      startDate: new Date("2025-03-12T09:00:00Z"),
      endDate: null,
    },
    {
      taskNo: 2,
      repairRequestId: 1000,
      technicianId: 11,
      taskStatus: RepairTaskStatus.IN_PROGRESS,
      startDate: new Date("2025-03-15T12:00:00Z"),
      endDate: null,
    },
    {
      taskNo: 3,
      repairRequestId: 1000,
      technicianId: 12,
      taskStatus: RepairTaskStatus.WAITING_FOR_APPROVAL,
      startDate: new Date("2025-03-18T14:00:00Z"),
      endDate: null,
    },
    {
      taskNo: 4,
      repairRequestId: 1001,
      technicianId: 13,
      taskStatus: RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE,
      startDate: new Date("2025-03-20T09:00:00Z"),
      endDate: null,
    },
    {
      taskNo: 5,
      repairRequestId: 1001,
      technicianId: 14,
      taskStatus: RepairTaskStatus.WAITING_FOR_SPARE_PARTS,
      startDate: new Date("2025-03-22T11:00:00Z"),
      endDate: null,
    },
    {
      taskNo: 6,
      repairRequestId: 1001,
      technicianId: 15,
      taskStatus: RepairTaskStatus.CLOSED,
      startDate: new Date("2025-03-25T08:00:00Z"),
      endDate: new Date("2025-03-25T15:30:00Z"),
    },
  ]);

  // ✅ Dummy Machines
  const [machines] = useState<Machine[]>([
    {
      serialNo: "MC-001",
      machineName: "Injection Molder",
      machineStatus: MachineStatus.ACTIVE,
      repairStatus: MachineRepairStatus.AVAILABLE,
      machineType: "MOLDER",
      description: "Plastic injection molding machine",
    },
    {
      serialNo: "MC-002",
      machineName: "Conveyor Belt",
      machineStatus: MachineStatus.ACTIVE,
      repairStatus: MachineRepairStatus.AVAILABLE,
      machineType: "CONVEYOR",
      description: "Assembly line conveyor belt",
    },
  ]);

  // ✅ Dummy Spare Parts
  const [parts, setParts] = useState<SparePart[]>([
    { partId: "p1", partName: "มอเตอร์ไฟฟ้า", unit: "pcs", quantity: 0, available: 3 },
    { partId: "p2", partName: "สายพาน", unit: "pcs", quantity: 0, available: 5 },
    { partId: "p3", partName: "เฟือง", unit: "pcs", quantity: 0, available: 2 },
  ]);

  // ✅ Update Task Status
  const handleUpdateStatus = (taskId: number, newStatus: RepairTaskStatus) => {
    setRepairTasks((prev) =>
      prev.map((t) =>
        t.taskNo === taskId ? { ...t, taskStatus: newStatus } : t
      )
    );
  };

  // ✅ Update Spare Parts
  const handleSaveParts = (taskId: number, newParts: SparePart[]) => {
    setParts(newParts);
    console.log("Updated parts for task:", taskId, newParts);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="p-4 space-y-4">
        {repairTasks.map((task) => {
          const machine = machines[task.taskNo % machines.length]; // dummy pairing
          return (
            <TaskDetail
              key={task.taskNo}
              task={task}
              machine={machine}
              parts={parts}
              role="technician"
              onUpdateStatus={handleUpdateStatus}
              onSaveParts={handleSaveParts}
            />
          );
        })}
      </div>
    </div>
  );
}
