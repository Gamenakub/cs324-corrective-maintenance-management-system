"use client";

import { useState } from "react";
import { TaskDetail } from "../../../components/ui/task-detail";
import { PageHeader } from "@/app/components/ui/page-header";

import { RepairTask } from "@/app/dto/repair-task.dto";
import { RepairRequest } from "@/app/dto/repair-request.dto";
import { Machine } from "@/app/dto/machine.dto";
import { SparePart } from "@/app/dto/spare-part.dto";

import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";
import { MachineStatus } from "@/app/enum/machine-status.enum";


export default function TaskDetailPage() {
  const [repairRequests] = useState<RepairRequest[]>([
    {
      repair_request_id: 1000,
      request_date: new Date("2025-03-01"),
      requested_by: 1,
      request_to: 2,
      status: RepairRequestStatus.NEW,
    },
    {
      repair_request_id: 1001,
      request_date: new Date("2025-03-05"),
      requested_by: 3,
      request_to: 4,
      status: RepairRequestStatus.IN_PROGRESS,
    },
  ]);

  // 🔹 Repair Tasks
  const [repairTasks, setRepairTasks] = useState<RepairTask[]>([
    {
      task_no: 1,
      repair_request_id: 1000,
      technician_id: 10,
      task_status: RepairTaskStatus.NEW,
      start_date: new Date("2025-03-12T09:00:00Z"),
      end_date: null,
    },
    {
      task_no: 2,
      repair_request_id: 1000,
      technician_id: 11,
      task_status: RepairTaskStatus.IN_PROGRESS,
      start_date: new Date("2025-03-15T12:00:00Z"),
      end_date: null,
    },
    {
      task_no: 3,
      repair_request_id: 1000,
      technician_id: 12,
      task_status: RepairTaskStatus.WAITING_FOR_APPROVAL,
      start_date: new Date("2025-03-18T14:00:00Z"),
      end_date: null,
    },
    {
      task_no: 4,
      repair_request_id: 1001,
      technician_id: 13,
      task_status: RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE,
      start_date: new Date("2025-03-20T09:00:00Z"),
      end_date: null,
    },
    {
      task_no: 5,
      repair_request_id: 1001,
      technician_id: 14,
      task_status: RepairTaskStatus.WAITING_FOR_SPARE_PARTS,
      start_date: new Date("2025-03-22T11:00:00Z"),
      end_date: null,
    },
    {
      task_no: 6,
      repair_request_id: 1001,
      technician_id: 15,
      task_status: RepairTaskStatus.CLOSED,
      start_date: new Date("2025-03-25T08:00:00Z"),
      end_date: new Date("2025-03-25T15:30:00Z"),
    },
  ]);

  // 🔹 Dummy Machines
  const [machines] = useState<Machine[]>([
    {
      serial_no: "MC-001",
      machine_name: "Injection Molder",
      machine_status: MachineStatus.ACTIVE,
      repair_status: null,
      machine_type: "MOLDER",
      description: "Plastic injection molding machine",
    },
    {
      serial_no: "MC-002",
      machine_name: "Conveyor Belt",
      machine_status: MachineStatus.REPAIRING,
      repair_status: null,
      machine_type: "CONVEYOR",
      description: "Assembly line conveyor belt",
    },
  ]);

  // 🔹 Dummy Spare Parts
  const [parts, setParts] = useState<SparePart[]>([
    { part_id: "p1", part_name: "มอเตอร์ไฟฟ้า", unit: "pcs", quantity: 0, available: 3 },
    { part_id: "p2", part_name: "สายพาน", unit: "pcs", quantity: 0, available: 5 },
    { part_id: "p3", part_name: "เฟือง", unit: "pcs", quantity: 0, available: 2 },
  ]);

  // 🔹 Update Task Status
  const handleUpdateStatus = (taskId: number, newStatus: RepairTaskStatus) => {
    setRepairTasks((prev) =>
      prev.map((t) =>
        t.task_no === taskId ? { ...t, task_status: newStatus } : t
      )
    );
  };

  // 🔹 Update Spare Parts
  const handleSaveParts = (taskId: number, newParts: SparePart[]) => {
    setParts(newParts);
    console.log("Updated parts for task:", taskId, newParts);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="p-4 space-y-4">
        {repairTasks.map((task) => {
          const machine = machines[task.task_no % machines.length]; // just assign dummy
          return (
            <TaskDetail
              key={task.task_no}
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
