"use client";
import React from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";
import { StatusBadge } from "@/app/components/ui/status-badge";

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
  const countByStatus = (status: Technician["status"]) =>
    mockTechnicians.filter((t) => t.status === status).length;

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
        <div className="grid grid-cols-4 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Technicians</h3>
            <p className="text-2xl font-bold">{mockTechnicians.length}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Available</h3>
            <p className="text-2xl font-bold">{countByStatus(0)}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Busy</h3>
            <p className="text-2xl font-bold">{countByStatus(1)}</p>
          </div>
          <div className="bg-red-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Unavailable</h3>
            <p className="text-2xl font-bold">{countByStatus(1)}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">ID</th>
                <th className="text-left p-3 font-semibold">Name</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockTechnicians.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-3">{t.id}</td>
                  <td className="p-3">{t.name}</td>
                  <td className="p-3">
                    <StatusBadge type={"technician"} status={t.status} />
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/maintenance-manager/manage-technician?id=${t.id}`}>
                      <Button className="text-white bg-blue-400 hover:bg-blue-500">
                        ดูรายละเอียด
                      </Button>
                    </Link>

                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
