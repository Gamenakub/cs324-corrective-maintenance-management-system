"use client";
import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

type Machine = {
  serialNo: string;
  name: string;
  type: string;
  description: string;
  status: "Operational" | "In Maintenance" | "Out of Service";
};

// Mock data
const mockMachines: Machine[] = [
  { serialNo: "M-001", name: "Injection Molder 1", type: "Injection Molder", description: "Hydraulic system", status: "Operational" },
  { serialNo: "M-002", name: "Assembly Line 1", type: "Assembly Line", description: "Conveyor belt motor issue", status: "In Maintenance" },
  { serialNo: "M-003", name: "Packaging Machine 2", type: "Packaging Machine", description: "Sensor calibration", status: "Operational" },
  { serialNo: "M-004", name: "Cutting Machine 1", type: "Cutting Machine", description: "Blade replacement needed", status: "Out of Service" },
];

export default function MachineDashboard() {
  const [machines, setMachines] = useState<Machine[]>([]);

  useEffect(() => {
    setTimeout(() => setMachines(mockMachines), 300);
  }, []);

  const countByStatus = (status: Machine["status"]) =>
    machines.filter((m) => m.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการเครื่องจักร</span>
          </h1>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Machines</h3>
            <p className="text-2xl font-bold">{machines.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">In Maintenance</h3>
            <p className="text-2xl font-bold">{countByStatus("In Maintenance")}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Operational</h3>
            <p className="text-2xl font-bold">{countByStatus("Operational")}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">Serial No</th>
                <th className="text-left p-3 font-semibold">Machine Name</th>
                <th className="text-left p-3 font-semibold">Type</th>
                <th className="text-left p-3 font-semibold">Description</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {machines.map((m) => (
                <tr key={m.serialNo} className="border-t">
                  <td className="p-3">{m.serialNo}</td>
                  <td className="p-3">{m.name}</td>
                  <td className="p-3">{m.type}</td>
                  <td className="p-3">{m.description}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        m.status === "Operational"
                          ? "bg-green-100 text-green-600"
                          : m.status === "In Maintenance"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/production-manager/machine-detail?serialNo=${m.serialNo}`}>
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
        <Link href="/role-page/production-manager/manage-machine">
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
