'use client';
import React, { useState, useEffect } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { SummaryCards } from "@/app/components/ui/summary-card";
import { repairStatusMap } from "@/app/utils/status";
import { DataTable } from "@/app/components/ui/data-table";


type Request = {
  id: number;
  machineId: string;
  description: string;
  requestedBy: string;
  deadline: string;
  status: number;
};

// 🔹 Dummy data 7 statuses
const mockRequests: Request[] = [
  {
    id: 1,
    machineId: "MCH-001",
    description: "Initial checkup",
    requestedBy: "Emily Carter",
    deadline: "2024-03-15",
    status: 0,
  },
  {
    id: 2,
    machineId: "MCH-002",
    description: "Replace broken belt",
    requestedBy: "David Lee",
    deadline: "2024-03-12",
    status: 1,
  },
  {
    id: 3,
    machineId: "MCH-003",
    description: "Calibrate sensor",
    requestedBy: "Sophia Clark",
    deadline: "2024-03-10",
    status: 2,
  },
  {
    id: 4,
    machineId: "MCH-004",
    description: "Fix hydraulic leak",
    requestedBy: "Michael Brown",
    deadline: "2024-03-18",
    status: 3,
  },
  {
    id: 5,
    machineId: "MCH-005",
    description: "Upgrade firmware",
    requestedBy: "Olivia Davis",
    deadline: "2024-03-20",
    status: 4,
  },
  {
    id: 6,
    machineId: "MCH-006",
    description: "Redo welding alignment",
    requestedBy: "James Wilson",
    deadline: "2024-03-22",
    status: 5,
  },
  {
    id: 7,
    machineId: "MCH-007",
    description: "Final inspection",
    requestedBy: "Emma Johnson",
    deadline: "2024-03-25",
    status: 6,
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
        <PageHeader/>

        {/* Summary cards */}
        <div>
          <SummaryCards
        data={mockRequests}
        statusMap={repairStatusMap}
        />

        </div>
        <DataTable
        type="repair"
        data={requests}
        actionHref={(row: Request) =>
          `/role-page/production-manager/request-detail?requestId=${row.id}`
        }
      />
      </main>
    </div>
  );
}

  
