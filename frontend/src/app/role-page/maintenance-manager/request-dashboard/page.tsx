"use client";
import React from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

type Request = {
  id: string;
  machine: string;
  description: string;
  requestedBy: string;
  deadline: string;
  status: "Scheduled" | "In Progress" | "Completed";
};

const mockRequests: Request[] = [
  {
    id: "REQ-001",
    machine: "Injection Molder 3",
    description: "Routine maintenance check",
    requestedBy: "Emily Carter",
    deadline: "2024-03-15",
    status: "Scheduled",
  },
  {
    id: "REQ-002",
    machine: "Assembly Line 1",
    description: "Conveyor belt malfunction",
    requestedBy: "David Lee",
    deadline: "2024-03-10",
    status: "In Progress",
  },
  {
    id: "REQ-003",
    machine: "Packaging Machine 2",
    description: "Sensor calibration needed",
    requestedBy: "Sophia Clark",
    deadline: "2024-03-05",
    status: "Completed",
  },
  {
    id: "REQ-004",
    machine: "Injection Molder 1",
    description: "Hydraulic leak",
    requestedBy: "Michael Brown",
    deadline: "2024-03-01",
    status: "In Progress",
  },
  {
    id: "REQ-005",
    machine: "Assembly Line 2",
    description: "Motor replacement",
    requestedBy: "Olivia Davis",
    deadline: "2024-02-25",
    status: "Completed",
  },
];

export default function Dashboard() {
  const countByStatus = (status: Request["status"]) =>
    mockRequests.filter((r) => r.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการซ่อมบำรุง</span>
          </h1>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Requests</h3>
            <p className="text-2xl font-bold">{mockRequests.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Pending</h3>
            <p className="text-2xl font-bold">{countByStatus("In Progress")}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Complete</h3>
            <p className="text-2xl font-bold">{countByStatus("Completed")}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">ID</th>
                <th className="text-left p-3 font-semibold">Machine</th>
                <th className="text-left p-3 font-semibold">Description</th>
                <th className="text-left p-3 font-semibold">Requested By</th>
                <th className="text-left p-3 font-semibold">Deadline</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockRequests.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3">{r.id}</td>
                  <td className="p-3">{r.machine}</td>
                  <td className="p-3">{r.description}</td>
                  <td className="p-3">{r.requestedBy}</td>
                  <td className="p-3">{r.deadline}</td>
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
                    <Link href={`/role-page/maintenance-manager/request-detail/`}>
                      <Button className="text-white bg-blue-400 hover:bg-blue-500">ดูรายละเอียด</Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8">
        <Link href="/role-page/production-manager/create-request">
          <button
            className="flex items-center justify-center bg-green-400 hover:bg-green-500 text-white w-14 h-14 rounded-full shadow-lg p-0"
            style={{ minWidth: 0 }}
          >
            <Add className="w-6 h-6" />
          </button>
        </Link>
      </div>
    </div>
  );
}
