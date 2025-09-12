'use client';
import React, { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import { Add } from "@mui/icons-material/";
import Link from "next/link";

type Request = {
  id: number;
  machineId: string;
  description: string;
  requestedBy: string;
  deadline: string;
  status:
    | "New"
    | "Accepted"
    | "Assigned"
    | "In Progress"
    | "Waiting for Approve"
    | "Rework"
    | "Complete";
};

// 🔹 Dummy data 7 statuses
const mockRequests: Request[] = [
  {
    id: 1,
    machineId: "MCH-001",
    description: "Initial checkup",
    requestedBy: "Emily Carter",
    deadline: "2024-03-15",
    status: "New",
  },
  {
    id: 2,
    machineId: "MCH-002",
    description: "Replace broken belt",
    requestedBy: "David Lee",
    deadline: "2024-03-12",
    status: "Accepted",
  },
  {
    id: 3,
    machineId: "MCH-003",
    description: "Calibrate sensor",
    requestedBy: "Sophia Clark",
    deadline: "2024-03-10",
    status: "Assigned",
  },
  {
    id: 4,
    machineId: "MCH-004",
    description: "Fix hydraulic leak",
    requestedBy: "Michael Brown",
    deadline: "2024-03-18",
    status: "In Progress",
  },
  {
    id: 5,
    machineId: "MCH-005",
    description: "Upgrade firmware",
    requestedBy: "Olivia Davis",
    deadline: "2024-03-20",
    status: "Waiting for Approve",
  },
  {
    id: 6,
    machineId: "MCH-006",
    description: "Redo welding alignment",
    requestedBy: "James Wilson",
    deadline: "2024-03-22",
    status: "Rework",
  },
  {
    id: 7,
    machineId: "MCH-007",
    description: "Final inspection",
    requestedBy: "Emma Johnson",
    deadline: "2024-03-25",
    status: "Complete",
  },
];

export default function Dashboard() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 🔹 ใช้ mockRequests แทนการ fetch API
    setTimeout(() => {
      setRequests(mockRequests);
      setLoading(false);
    }, 500);

    /*
    // ถ้าจะใช้ API จริง ค่อยเปิดอันนี้แทน
    const fetchRequests = async () => {
      try {
        const res = await fetch(`${process.env.API_URL}/maintenance-request`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to fetch requests");

        const data = await res.json();
        setRequests(data || []);
      } catch (err) {
        console.error("Error fetching requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
    */
  }, []);

  const countByStatus = (status: Request["status"]) =>
    requests.filter((r) => r.status === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายการซ่อมบำรุง</span>
          </h1>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Requests</h3>
            <p className="text-2xl font-bold">{requests.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">In Progress</h3>
            <p className="text-2xl font-bold">{countByStatus("In Progress")}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Complete</h3>
            <p className="text-2xl font-bold">{countByStatus("Complete")}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4">
          {loading ? (
            <p className="p-4 text-center text-gray-500">Loading...</p>
          ) : (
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
                {requests.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-3">{r.id}</td>
                    <td className="p-3">{r.machineId}</td>
                    <td className="p-3">{r.description}</td>
                    <td className="p-3">{r.requestedBy}</td>
                    <td className="p-3">{r.deadline}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium
                          ${r.status === "New" ? "bg-gray-100 text-gray-600" :
                          r.status === "Accepted" ? "bg-blue-100 text-blue-600" :
                          r.status === "Assigned" ? "bg-purple-100 text-purple-600" :
                          r.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
                          r.status === "Waiting for Approve" ? "bg-orange-100 text-orange-600" :
                          r.status === "Rework" ? "bg-red-100 text-red-600" :
                          "bg-green-100 text-green-600"}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <Link href={`/role-page/production-manager/request-detail?requestId=${r.id}`}>
                        <Button className="text-white bg-blue-400 hover:bg-blue-500">
                          ดูรายละเอียด
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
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
