"use client";
import React from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

type Assignment = {
  id: string;
  task: string;
  machine: string;
  description: string;
  status: "Scheduled" | "In Progress" | "Completed";
};

const mockAssignments: Assignment[] = [
  {
    id: "TSK-001",
    task: "Routine maintenance",
    machine: "Injection Molder 3",
    description: "Routine maintenance check",
    status: "Scheduled",
  },
  {
    id: "TSK-002",
    task: "Conveyor repair",
    machine: "Assembly Line 1",
    description: "Conveyor belt malfunction",
    status: "In Progress",
  },
  {
    id: "TSK-003",
    task: "Sensor calibration",
    machine: "Packaging Machine 2",
    description: "Sensor calibration needed",
    status: "Completed",
  },
  {
    id: "TSK-004",
    task: "Hydraulic leak fix",
    machine: "Injection Molder 1",
    description: "Hydraulic leak",
    status: "In Progress",
  },
  {
    id: "TSK-005",
    task: "Motor replacement",
    machine: "Assembly Line 2",
    description: "Motor replacement",
    status: "Completed",
  },
];

export default function TechnicianDashboard() {
  const countByStatus = (status: Assignment["status"]) =>
    mockAssignments.filter((r) => r.status === status).length;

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
            <p className="text-2xl font-bold">{mockAssignments.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Pending</h3>
            <p className="text-2xl font-bold">{countByStatus("In Progress")}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Completed</h3>
            <p className="text-2xl font-bold">{countByStatus("Completed")}</p>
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
              {mockAssignments.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3">{r.id}</td>
                  <td className="p-3">{r.task}</td>
                  <td className="p-3">{r.machine}</td>
                  <td className="p-3">{r.description}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        r.status === "Scheduled"
                          ? "bg-blue-100 text-blue-600"
                          : r.status === "In Progress"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/technician/assignment-detail/${r.id}`}>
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
