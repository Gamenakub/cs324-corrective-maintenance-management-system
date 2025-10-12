'use client';
import React, { useState, useEffect } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { repairTaskStatusMap } from "@/app/utils/status-map";
import { RepairTask } from "@/app/dto/repair-task.dto";
import { MachineTaskList } from "@/app/dto/machine.dto";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";

export const mockMachineTasks: MachineTaskList[] = [
  {
    serial_no: "MCH-001",
    repair_request_id: 1000,
    task_no: 1,
    description: "Routine maintenance of hydraulic press",
    expected_date: new Date("2025-09-20T08:00:00Z"),
  },
  {
    serial_no: "MCH-002",
    repair_request_id: 1001,
    task_no: 2,
    description: "CNC lathe vibration issue",
    expected_date: new Date("2025-09-21T09:30:00Z"),
  },
  {
    serial_no: "MCH-003",
    repair_request_id: 1002,
    task_no: 3,
    description: "Replace filter on air compressor",
    expected_date: new Date("2025-09-22T10:00:00Z"),
  },
  {
    serial_no: "MCH-004",
    repair_request_id: 1003,
    task_no: 4,
    description: "Hydraulic pump check",
    expected_date: new Date("2025-09-22T11:00:00Z"),
  },
  {
    serial_no: "MCH-005",
    repair_request_id: 1004,
    task_no: 5,
    description: "Calibrate laser cutting sensor",
    expected_date: new Date("2025-09-23T08:00:00Z"),
  },
  {
    serial_no: "MCH-006",
    repair_request_id: 1005,
    task_no: 6,
    description: "Final test and clean air filter",
    expected_date: new Date("2025-09-24T08:00:00Z"),
  },
];


export const mockRepairTasks: RepairTask[] = [
  {
    task_no: 1,
    repair_request_id: 1000,
    technician_id: 1,
    task_status: RepairTaskStatus.NEW,
    start_date: new Date("2025-09-20T08:00:00Z"),
    end_date: null,
  },
  {
    task_no: 2,
    repair_request_id: 1000,
    technician_id: 2,
    task_status: RepairTaskStatus.IN_PROGRESS,
    start_date: new Date("2025-09-21T09:30:00Z"),
    end_date: null,
  },
  {
    task_no: 3,
    repair_request_id: 1002,
    technician_id: 3,
    task_status: RepairTaskStatus.WAITING_FOR_APPROVAL,
    start_date: new Date("2025-09-22T10:00:00Z"),
    end_date: null,
  },
  {
    task_no: 4,
    repair_request_id: 1003,
    technician_id: 4,
    task_status: RepairTaskStatus.WAITING_FOR_SPARE_PARTS,
    start_date: new Date("2025-09-22T11:00:00Z"),
    end_date: null,
  },
  {
    task_no: 5,
    repair_request_id: 1004,
    technician_id: 5,
    task_status: RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE,
    start_date: new Date("2025-09-23T08:00:00Z"),
    end_date: null,
  },
  {
    task_no: 6,
    repair_request_id: 1005,
    technician_id: 6,
    task_status: RepairTaskStatus.CLOSED,
    start_date: new Date("2025-09-24T08:00:00Z"),
    end_date: new Date("2025-09-24T15:30:00Z"),
  },
];

export const mockTaskWithMachine = mockMachineTasks.map(machineTask => {
  const repairTask = mockRepairTasks.find(r => r.task_no === machineTask.task_no);

  return {
    id: machineTask.task_no,
    task: `TASK-${machineTask.task_no}`,
    machine: machineTask.serial_no,
    description: machineTask.description ?? "-",
    expected_date: machineTask.expected_date,
    repair_request_id: machineTask.repair_request_id,
    status: repairTask?.task_status ?? "new", // 🔹 use correct status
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
        <PageHeader/>

        {/* Summary cards */}
        <div>
          <SummaryCards
        data={mockRepairTasks.map(task => ({ ...task, status: task.task_status }))}
        statusMap={repairTaskStatusMap}
        />

        </div>
        <DataTable
          type="task"
          data={mockTaskWithMachine}
          actionHref={(row: any) =>
            `/role-page/maintenance-technician/task-detail?requestId=${row.repair_request_id}`
          }
        />
      </main>
    </div>
  );
}
