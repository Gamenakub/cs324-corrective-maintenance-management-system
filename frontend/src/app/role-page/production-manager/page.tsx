import React from "react";
import { Button } from "../../components/ui/button";
import { SearchInputWithIcon } from "../../components/ui/searchbar";
import { CategoryOutlined, Sort , Add, NotificationsOutlined, AccountCircleOutlined} from "@mui/icons-material/";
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
    <div className="min-h-screen flex">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold">หัวหน้าฝ่ายผลิต</h1>
              <p className="text-lg text-gray-600">หน้าแสดงรายการซ่อมบำรุง</p>
            </div>
          </div>

          <div className="flex gap-4 items-center w-full pt-4">
            <div className="flex-1">
              <SearchInputWithIcon placeholder="ค้นหารายการซ่อมบำรุง" />
            </div>
              <Link href="/role-page/production-manager/create-request">  
                <Button className="flex items-center gap-1 h-10 px-4">
                  <Add className="w-4 h-4 text-black" />
                  สร้างคำขอ
                </Button>
              </Link>
            <div className="flex items-center gap-4 ml-auto">
              <Button className="flex items-center gap-1">
                <CategoryOutlined className="w-4 h-4 text-black" />ประเภทคำขอ
              </Button>
              <Button className="flex items-center gap-1">
                <Sort className="w-4 h-4 text-black" />เรียงตาม
              </Button>
            </div>
          </div>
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
                // <Link key={r.id} href={`/role-page/production-manager/request/${r.id}`}>
                <tr key={r.id} 
                  // onClick={() =>
                  //   router.push(`/role-page/production-manager/request/${r.id}`)
                  // }
                  className="border-t">
                  <td className="p-3">{r.id}</td>
                  <td className="p-3">{r.machine}</td>
                  <td className="p-3">{r.description}</td>
                  <td className="p-3">{r.requestedBy}</td>
                  <td className="p-3">{r.deadline}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium
                      ${r.status === "Scheduled" ? "bg-blue-100 text-blue-600" :
                        r.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
                        r.status === "Completed" ? "bg-green-100 text-green-600" :
                        "bg-red-100 text-red-600"}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <Link href={`/role-page/production-manager/request-detail/`}>
                                                                      {/* ${r.id} */}
                      <Button className="text-blue-600 hover:underline"> ดูรายละเอียด</Button>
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
