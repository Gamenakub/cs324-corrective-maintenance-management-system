"use client";
import React, { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Dropdown } from "../../components/ui/dropdown";
import { SearchInputWithIcon } from "../../components/ui/searchbar";
import { CategoryOutlined, Sort, Add } from "@mui/icons-material/";
import Link from "next/link";

type Request = {
  id: number;
  machineId: string;
  description: string;
  // requestedBy: string;
  deadline: string;
  status: "Scheduled" | "In Progress" | "Completed";
};

export default function Dashboard() {
  // ✅ state สำหรับเก็บ request
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  // filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | "Scheduled" | "In Progress" | "Completed">("All");
  const [sortBy, setSortBy] = useState<"id" | "deadline" | "machine" | "status">("deadline");

  // ✅ fetch ข้อมูลจาก API
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch(`${process.env.API_URL}/maintenance-request`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to fetch requests");

        const data = await res.json();
        setRequests(data || []); // assume API ส่ง { items: [...] }
      } catch (err) {
        console.error("Error fetching requests:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // ฟังก์ชันนับจำนวนตามสถานะ
  const countByStatus = (status: Request["status"]) =>
    requests.filter((r) => r.status === status).length;

  // filter + sort
  const filteredRequests = requests
    .filter((r) => {
      const matchesSearch =
        // r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.machineId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(searchTerm.toLowerCase());
        // r.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = categoryFilter === "All" || r.status === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // if (sortBy === "id") return a.id.localeCompare(b.id);
      if (sortBy === "deadline") return a.deadline.localeCompare(b.deadline);
      if (sortBy === "machine") return a.machineId.localeCompare(b.machineId);
      if (sortBy === "status") return a.status.localeCompare(b.status);
      return 0;
    });

  return (
    <div className="min-h-screen flex">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <div className="flex justify-between items-center">
            <h1 className="text-4xl font-bold">
              หัวหน้าฝ่ายผลิต
              <span className="pt-1 ml-2 text-4xl font-normal">/ รายการซ่อมบำรุง</span>
            </h1>
          </div>

          <div className="flex gap-4 items-center w-full pt-4">
            <div className="flex-1">
              <SearchInputWithIcon placeholder="ค้นหารายการซ่อมบำรุง" />
            </div>
            <Link href="/role-page/production-manager/create-request">
              <Button className="flex items-center bg-white gap-1 h-10 px-4 hover:bg-green-200 text-black font-medium">
                <Add className="w-4 h-4 text-black" />
                สร้างคำขอ
              </Button>
            </Link>
            <div className="flex items-center gap-4 ml-auto">
              <Dropdown
                label={
                  <>
                    <CategoryOutlined className="w-4 h-4 text-black" />
                    ประเภทคำขอ
                  </>
                }
                items={[
                  { label: "ทั้งหมด", value: "All" },
                  { label: "Scheduled", value: "Scheduled" },
                  { label: "In Progress", value: "In Progress" },
                  { label: "Completed", value: "Completed" },
                ]}
                onSelect={(value: "All" | "Scheduled" | "In Progress" | "Completed") => setCategoryFilter(value)}
              />

              <Dropdown
                label={
                  <>
                    <Sort className="w-4 h-4 text-black" />
                    เรียงตาม
                  </>
                }
                items={[
                  { label: "ID", value: "id" },
                  { label: "Deadline", value: "deadline" },
                  { label: "Machine", value: "machine" },
                  { label: "Status", value: "status" },
                ]}
                onSelect={(value: "id" | "deadline" | "machine" | "status") => setSortBy(value)}
              />
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Requests</h3>
            <p className="text-2xl font-bold">{requests.length}</p>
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
                {filteredRequests.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-3">{r.id}</td>
                    <td className="p-3">{r.machineId}</td>
                    <td className="p-3">{r.description}</td>
                    {/* <td className="p-3">{r.requestedBy}</td> */}
                    <td className="p-3">{r.deadline}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium
                        ${
                          r.status === "Scheduled"
                            ? "bg-blue-100 text-blue-600"
                            : r.status === "In Progress"
                            ? "bg-yellow-100 text-yellow-700"
                            : r.status === "Completed"
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <Link href={`/role-page/production-manager/request-detail/${r.id}`}>
                        <Button className="text-white bg-blue-400 hover:bg-500">ดูรายละเอียด</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
