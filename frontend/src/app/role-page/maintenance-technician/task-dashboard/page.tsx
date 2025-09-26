'use client';
import React, { useState, useEffect } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { taskStatusMap } from "@/app/utils/status";

type Assignment = {
  id: string;
  task: string;
  machine: string;
  description: string;
  status: number;
};

// 🔹 Dummy assignments
const mockAssignments: Assignment[] = [
  { id: "TSK-001", task: "Routine maintenance", machine: "Injection Molder 3", description: "Routine maintenance check", status: 0 },
  { id: "TSK-002", task: "Conveyor repair", machine: "Assembly Line 1", description: "Conveyor belt malfunction", status: 1 },
  { id: "TSK-003", task: "Sensor calibration", machine: "Packaging Machine 2", description: "Sensor calibration needed", status: 2 },
  { id: "TSK-004", task: "Hydraulic leak fix", machine: "Injection Molder 1", description: "Hydraulic leak", status: 3 },
  { id: "TSK-005", task: "Motor replacement", machine: "Assembly Line 2", description: "Motor replacement", status: 4 },
  { id: "TSK-006", task: "Final inspection", machine: "Packaging Machine 1", description: "Final inspection", status: 5 },
];

export default function TechnicianDashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    setAssignments(mockAssignments);
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <PageHeader/>

        {/* Summary cards */}
        <div>
          <SummaryCards
        data={mockAssignments}
        statusMap={taskStatusMap}
        />

        </div>
        <DataTable
        type="task"
        data={mockAssignments}
        actionHref={(row: Assignment) =>
          `/role-page/maintenance-technician/task-detail?requestId=${row.id}`
        }
      />
      </main>
    </div>
  );
}
