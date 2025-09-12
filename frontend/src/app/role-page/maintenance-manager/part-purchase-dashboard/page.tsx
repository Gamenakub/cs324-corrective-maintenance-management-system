"use client";
import React from "react";
import { Button } from "../../../components/ui/button";
import Link from "next/link";

type PartRequest = {
  id: string;
  requestDate: string;
  status: "New" | "Approved" | "Rejected" | "Done";
  approvedBy?: string;
  taskNo: string;
  repairRequestId: string;
  requestedBy: string;
  operatedBy: string; // storage staff
  parts: { name: string; qty: number }[];
};

const mockPartRequests: PartRequest[] = [
  {
    id: "PR-001",
    requestDate: "2024-03-01",
    status: "New",
    taskNo: "T-101",
    repairRequestId: "REQ-001",
    requestedBy: "Emily Carter",
    operatedBy: "John Smith",
    parts: [
      { name: "Motor", qty: 2 },
      { name: "Belt", qty: 4 },
    ],
  },
  {
    id: "PR-002",
    requestDate: "2024-03-02",
    status: "Approved",
    approvedBy: "Manager A",
    taskNo: "T-102",
    repairRequestId: "REQ-002",
    requestedBy: "David Lee",
    operatedBy: "Alice Johnson",
    parts: [{ name: "Gear", qty: 1 }],
  },
  {
    id: "PR-003",
    requestDate: "2024-03-03",
    status: "Rejected",
    approvedBy: "Manager B",
    taskNo: "T-103",
    repairRequestId: "REQ-003",
    requestedBy: "Sophia Clark",
    operatedBy: "Mike Lee",
    parts: [{ name: "Sensor", qty: 2 }],
  },
];

export default function PartRequestDashboard() {
  const countByStatus = (status: PartRequest["status"]) =>
    mockPartRequests.filter((r) => r.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ คำขอซื้ออะไหล่</span>
          </h1>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Requests</h3>
            <p className="text-2xl font-bold">{mockPartRequests.length}</p>
          </div>
          <div className="bg-gray-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">New</h3>
            <p className="text-2xl font-bold">{countByStatus("New")}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Approved</h3>
            <p className="text-2xl font-bold">{countByStatus("Approved")}</p>
          </div>
          <div className="bg-red-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Rejected</h3>
            <p className="text-2xl font-bold">{countByStatus("Rejected")}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="text-left p-3 font-semibold">ID</th>
                <th className="text-left p-3 font-semibold">Request Date</th>
                <th className="text-left p-3 font-semibold">Status</th>
                <th className="text-left p-3 font-semibold">Approved By</th>
                <th className="text-left p-3 font-semibold">Task No.</th>
                <th className="text-left p-3 font-semibold">Repair Request ID</th>
                <th className="text-left p-3 font-semibold">Requested By</th>
                <th className="text-left p-3 font-semibold">Operated By</th>
                <th className="text-left p-3 font-semibold">Parts</th>
              </tr>
            </thead>
            <tbody>
            {mockPartRequests.map((r) => (
                <tr key={r.id} className="border-t">
                <td className="p-3">{r.id}</td>
                <td className="p-3">{r.requestDate}</td>
                <td className="p-3">
                    <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                        r.status === "New"
                        ? "bg-gray-100 text-gray-700"
                        : r.status === "Approved"
                        ? "bg-green-100 text-green-700"
                        : r.status === "Rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                    >
                    {r.status}
                    </span>
                </td>
                <td className="p-3">{r.approvedBy || "-"}</td>
                <td className="p-3">{r.taskNo}</td>
                <td className="p-3">{r.repairRequestId}</td>
                <td className="p-3">{r.requestedBy}</td>
                <td className="p-3">{r.operatedBy}</td>
                <td className="p-3">
                    {r.parts.map((p) => (
                    <div key={p.name}>
                        {p.name} × {p.qty}
                    </div>
                    ))}
                </td>
                {/* ปุ่มดำเนินการ */}
                <td className="p-3">
                    <Link href={`/role-page/maintenance-manager/part-purchase-detail`}>
                    <Button className="bg-blue-400 hover:bg-blue-500 text-white">
                        ดำเนินการ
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
