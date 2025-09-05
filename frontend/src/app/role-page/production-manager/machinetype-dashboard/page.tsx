"use client";
import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

// Machine type
type MachineType = {
  id: number;
  typeName: string;
  partsNeeded: string[];
};

// Example/mock data
const mockMachineTypes: MachineType[] = [
  { id: 1, typeName: "Injection Molder", partsNeeded: ["Motor", "Sensor", "Hydraulic Pump"] },
  { id: 2, typeName: "Assembly Line", partsNeeded: ["Conveyor Belt", "Roller", "Motor"] },
  { id: 3, typeName: "Packaging Machine", partsNeeded: ["Sensor", "Gear", "Motor"] },
  { id: 4, typeName: "Cutting Machine", partsNeeded: ["Blade", "Motor", "Safety Guard"] },
];

export default function MachineTypeDashboard() {
  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);

  // Simulate API fetch
  useEffect(() => {
    setTimeout(() => {
      setMachineTypes(mockMachineTypes);
    }, 300);
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ ประเภทเครื่องจักร</span>
          </h1>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4 mt-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">ID</th>
                <th className="text-left p-3 font-semibold">Machine Type</th>
                <th className="text-left p-3 font-semibold">Parts Needed</th>
                <th className="text-left p-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {machineTypes.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-3">{m.id}</td>
                  <td className="p-3">{m.typeName}</td>
                  <td className="p-3">{m.partsNeeded.join(", ")}</td>
                  <td className="p-3">
                    <Link href={`/role-page/production-manager/machine-type-detail?id=${m.id}`}>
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
        <Link href="/role-page/production-manager/manage-machine-types">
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
