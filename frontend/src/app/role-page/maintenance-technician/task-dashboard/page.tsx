'use client';
import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import Link from "next/link";

type Assignment = {
  id: string;
  task: string;
  machine: string;
  description: string;
  status: number; // 0-5
};

// 🔹 Status map
const statusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "In Progress", color: "bg-yellow-100 text-yellow-700" },
  2: { label: "Waiting for approval", color: "bg-purple-100 text-purple-700" },
  3: { label: "Waiting for Spare part", color: "bg-orange-100 text-orange-700" },
  4: { label: "Waiting for parts purchase", color: "bg-red-100 text-red-700" },
  5: { label: "Closed", color: "bg-green-100 text-green-700" },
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

  const countByStatus = (status: number) => assignments.filter(a => a.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            ช่างซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการงานที่ได้รับมอบหมาย</span>
          </h1>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Assignments</h3>
            <p className="text-2xl font-bold">{assignments.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">In Progress</h3>
            <p className="text-2xl font-bold">{countByStatus(1)}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Closed</h3>
            <p className="text-2xl font-bold">{countByStatus(5)}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">ID</th>
                <th className="text-left p-3 font-semibold">Task</th>
                <th className="text-left p-3 font-semibold">Machine</th>
                <th className="text-left p-3 font-semibold">Description</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id} className="border-t">
                  <td className="p-3">{a.id}</td>
                  <td className="p-3">{a.task}</td>
                  <td className="p-3">{a.machine}</td>
                  <td className="p-3">{a.description}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusMap[a.status].color}`}>
                      {statusMap[a.status].label}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/maintenance-technician/task-detail`}>
                      <Button className="text-white bg-blue-400 hover:bg-blue-500">ดูรายละเอียด</Button>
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
