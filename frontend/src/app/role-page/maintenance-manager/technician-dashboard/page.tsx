"use client";
import React from "react";
import { userStatusMap } from "@/app/utils/status-map";
import { DataTable } from "@/app/components/ui/data-table";
import { SummaryCards } from "@/app/components/ui/summary-card";
import type { User } from "@/app/dto/user.dto";
import { UserStatus } from "@/app/enum/user-status.enum";

// Mock data
const mockusers: User[] = [
  { 
    user_id: "TECH-001", 
    password: "dummy123", 
    name: "John Smith", 
    role: "maintenance-technician", 
    status: UserStatus.ACTIVE 
  },
  { 
    user_id: "TECH-002", 
    password: "dummy123", 
    name: "Emily Carter", 
    role: "maintenance-technician", 
    status: UserStatus.ACTIVE 
  },
  { 
    user_id: "TECH-003", 
    password: "dummy123", 
    name: "Michael Brown", 
    role: "maintenance-technician", 
    status: UserStatus.IN_WORK 
  },
  { 
    user_id: "TECH-004", 
    password: "dummy123", 
    name: "Olivia Davis", 
    role: "maintenance-technician", 
    status: UserStatus.ACTIVE 
  },
  { 
    user_id: "TECH-005", 
    password: "dummy123", 
    name: "David Lee", 
    role: "maintenance-technician", 
    status: UserStatus.IN_WORK 
  },
];

export default function userDashboard() {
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
        data={mockusers}
        statusMap={userStatusMap}
        />

        </div>
        <DataTable
        type="technician"
        data={mockusers.map(user => ({ ...user, id: user.user_id }))}
        actionHref={(row: User & { id: string }) =>
          `/role-page/maintenance-manager/manage-technician?requestId=${row.id}`
        }
      />
      </main>
    </div>
  );
}
