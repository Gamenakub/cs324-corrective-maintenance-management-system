"use client";
import React from "react";
import { technicianStatusMap } from "@/app/utils/status";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";

type Technician = {
  id: string;
  name: string;
  status: number;
};

// Mock data
const mockTechnicians: Technician[] = [
  { id: "TECH-001", name: "John Smith", status: 0 },
  { id: "TECH-002", name: "Emily Carter", status: 1 },
  { id: "TECH-003", name: "Michael Brown", status: 2 },
  { id: "TECH-004", name: "Olivia Davis", status: 0 },
  { id: "TECH-005", name: "David Lee", status: 1 },
];

export default function TechnicianDashboard() {
  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายชื่อช่างซ่อมบำรุง</span>
          </h1>
        </div>

        {/* Summary cards */}
        <div>
          <SummaryCards
        data={mockTechnicians}
        statusMap={technicianStatusMap}
        />

        </div>
        <DataTable
        type="technician"
        data={mockTechnicians}
        actionHref={(row: Technician) =>
          `/role-page/maintenance-manager/manage-technician?requestId=${row.id}`
        }
      />
      </main>
    </div>
  );
}
