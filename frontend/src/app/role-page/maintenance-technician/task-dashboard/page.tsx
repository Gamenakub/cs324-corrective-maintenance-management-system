'use client';
import React, { useState, useEffect } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { repairTaskStatusMap } from "@/app/utils/status-map";
import type { RepairTask } from "@/app/dto/repair-task.dto";
import type { MachineTaskList } from "@/app/dto/machine.dto";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";

// ✅ Mock MachineTaskList (camelCase)
export const mockMachineTasks: MachineTaskList[] = [
  {
    serialNo: "MCH-001",
    repairRequestId: 1000,
    taskNo: 1,
    description: "Routine maintenance of hydraulic press",
    expectedDate: new Date("2025-09-20T08:00:00Z"),
  },
  {
    serialNo: "MCH-002",
    repairRequestId: 1001,
    taskNo: 2,
    description: "CNC lathe vibration issue",
    expectedDate: new Date("2025-09-21T09:30:00Z"),
  },
  {
    serialNo: "MCH-003",
    repairRequestId: 1002,
    taskNo: 3,
    description: "Replace filter on air compressor",
    expectedDate: new Date("2025-09-22T10:00:00Z"),
  },
  {
    serialNo: "MCH-004",
    repairRequestId: 1003,
    taskNo: 4,
    description: "Hydraulic pump check",
    expectedDate: new Date("2025-09-22T11:00:00Z"),
  },
  {
    serialNo: "MCH-005",
    repairRequestId: 1004,
    taskNo: 5,
    description: "Calibrate laser cutting sensor",
    expectedDate: new Date("2025-09-23T08:00:00Z"),
  },
  {
    serialNo: "MCH-006",
    repairRequestId: 1005,
    taskNo: 6,
    description: "Final test and clean air filter",
    expectedDate: new Date("2025-09-24T08:00:00Z"),
  },
];

// ✅ Mock RepairTask (camelCase)
export const mockRepairTasks: RepairTask[] = [
  {
    taskNo: 1,
    repairRequestId: 1000,
    technicianId: 1,
    taskStatus: RepairTaskStatus.NEW,
    startDate: new Date("2025-09-20T08:00:00Z"),
    endDate: null,
  },
  {
    taskNo: 2,
    repairRequestId: 1000,
    technicianId: 2,
    taskStatus: RepairTaskStatus.IN_PROGRESS,
    startDate: new Date("2025-09-21T09:30:00Z"),
    endDate: null,
  },
  {
    taskNo: 3,
    repairRequestId: 1002,
    technicianId: 3,
    taskStatus: RepairTaskStatus.WAITING_FOR_APPROVAL,
    startDate: new Date("2025-09-22T10:00:00Z"),
    endDate: null,
  },
  {
    taskNo: 4,
    repairRequestId: 1003,
    technicianId: 4,
    taskStatus: RepairTaskStatus.WAITING_FOR_SPARE_PARTS,
    startDate: new Date("2025-09-22T11:00:00Z"),
    endDate: null,
  },
  {
    taskNo: 5,
    repairRequestId: 1004,
    technicianId: 5,
    taskStatus: RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE,
    startDate: new Date("2025-09-23T08:00:00Z"),
    endDate: null,
  },
  {
    taskNo: 6,
    repairRequestId: 1005,
    technicianId: 6,
    taskStatus: RepairTaskStatus.CLOSED,
    startDate: new Date("2025-09-24T08:00:00Z"),
    endDate: new Date("2025-09-24T15:30:00Z"),
  },
];

// ✅ Merge RepairTask + MachineTask
export const mockTaskWithMachine = mockMachineTasks.map((machineTask) => {
  const repairTask = mockRepairTasks.find((r) => r.taskNo === machineTask.taskNo);

  return {
    id: machineTask.taskNo,
    task: `TASK-${machineTask.taskNo}`,
    machine: machineTask.serialNo,
    description: machineTask.description ?? "-",
    expectedDate: machineTask.expectedDate,
    repairRequestId: machineTask.repairRequestId,
    status: repairTask?.taskStatus ?? RepairTaskStatus.NEW,
  };
});

export default function TechnicianDashboard() {
  const [repairTasks, setRepairTasks] = useState<RepairTask[]>([]);

  useEffect(() => {
    setRepairTasks(mockRepairTasks);
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader />

        {/* Summary Cards */}
        <SummaryCards
          data={mockRepairTasks.map((task) => ({
            ...task,
            status: task.taskStatus,
          }))}
          statusMap={repairTaskStatusMap}
        />

        {/* Data Table */}
        <DataTable
          type="task"
          data={mockTaskWithMachine}
          actionHref={(row: any) =>
            `/role-page/maintenance-technician/task-detail?requestId=${row.repairRequestId}`
          }
        />
      </main>
    </div>
  );
}
