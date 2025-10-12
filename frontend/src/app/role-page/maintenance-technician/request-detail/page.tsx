"use client";

import { useState } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../components/ui/request-detail";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import { User } from "@/app/dto/user.dto";
import { UserStatus } from "@/app/enum/user-status.enum";

const technicians: User[] = [
  {
    user_id: "1",
    password: "dummy123",
    name: "นาย ก ช่างไฟ",
    role: "maintenance-technician",
    status: UserStatus.ACTIVE,
  },
  {
    user_id: "2",
    password: "dummy123",
    name: "นางสาว ข ช่างเครื่อง",
    role: "maintenance-technician",
    status: UserStatus.ACTIVE,
  },
  {
    user_id: "3",
    password: "dummy123",
    name: "นาย ค ช่างเชื่อม",
    role: "maintenance-technician",
    status: UserStatus.ACTIVE,
  },
];


// ✅ Dummy Repair Requests
const mockRepairRequests: RepairRequest[] = [
  {
    repair_request_id: 1,
    request_date: new Date("2024-03-01"),
    requested_by: 101,
    request_to: 201,
    status: RepairRequestStatus.NEW,
  },
  {
    repair_request_id: 2,
    request_date: new Date("2024-03-02"),
    requested_by: 102,
    request_to: 202,
    status: RepairRequestStatus.ACCEPTED,
  },
  {
    repair_request_id: 3,
    request_date: new Date("2024-03-03"),
    requested_by: 103,
    request_to: 203,
    status: RepairRequestStatus.IN_PROGRESS,
  },
  {
    repair_request_id: 4,
    request_date: new Date("2024-03-04"),
    requested_by: 104,
    request_to: 204,
    status: RepairRequestStatus.WAITING_FOR_APPROVAL,
  },
  {
    repair_request_id: 5,
    request_date: new Date("2024-03-05"),
    requested_by: 105,
    request_to: 205,
    status: RepairRequestStatus.REWORK,
  },
  {
    repair_request_id: 6,
    request_date: new Date("2024-03-06"),
    requested_by: 106,
    request_to: 206,
    status: RepairRequestStatus.CLOSED,
  },
];

// ✅ Dummy MachineReqList
const mockMachineReqList: MachineReqList[] = [
  {
    serial_no: "MC-100",
    repair_request_id: 1,
    description: "ตรวจสอบระบบไฟฟ้า",
    expected_date: new Date("2024-03-20T09:00:00Z"),
  },
  {
    serial_no: "MC-101",
    repair_request_id: 1,
    description: "ตรวจสอบสายพาน",
    expected_date: new Date("2024-03-20T15:00:00Z"),
  },
  {
    serial_no: "MC-200",
    repair_request_id: 2,
    description: "เปลี่ยนฟิวส์",
    expected_date: new Date("2024-03-21T10:00:00Z"),
  },
  {
    serial_no: "MC-300",
    repair_request_id: 3,
    description: "ปรับตั้งมอเตอร์",
    expected_date: new Date("2024-03-22T14:00:00Z"),
  },
  {
    serial_no: "MC-400",
    repair_request_id: 4,
    description: "ตรวจสอบเซนเซอร์",
    expected_date: new Date("2024-03-23T11:00:00Z"),
  },
  {
    serial_no: "MC-500",
    repair_request_id: 5,
    description: "เชื่อมโครงเหล็กใหม่",
    expected_date: new Date("2024-03-24T16:00:00Z"),
  },
  {
    serial_no: "MC-600",
    repair_request_id: 6,
    description: "ล้างเครื่องจักร",
    expected_date: new Date("2024-03-25T13:00:00Z"),
  },
];

export default function Page() {
  // ✅ Adapt RepairRequest + MachineReqList into `Request` type for RequestDetail
  const [requests, setRequests] = useState(() =>
    mockRepairRequests.map((req) => ({
      id: req.repair_request_id, // <-- RequestDetail expects `id`
      requestedBy: `User-${req.requested_by}`, // fake username from ID
      repairedBy: "", // can later be filled when assigned
      status: req.status,
      machines: mockMachineReqList.filter(
        (m) => m.repair_request_id === req.repair_request_id
      ),
    }))
  );

  const allDone = requests.every(
    (req) => req.status === RepairRequestStatus.CLOSED
  );

  const handleReportAll = () => {
    setRequests(
      mockRepairRequests.map((req) => ({
        id: req.repair_request_id,
        requestedBy: `User-${req.requested_by}`,
        repairedBy: "",
        status: req.status,
        machines: mockMachineReqList.filter(
          (m) => m.repair_request_id === req.repair_request_id
        ),
      }))
    );
    alert("สร้าง dummy data ครบทุกสถานะเรียบร้อย");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader />

      {/* Request Details */}
      {mockRepairRequests.map((req) => (
      <RequestDetail
      key={req.repair_request_id}
      request={req}
      machines={mockMachineReqList.filter(
        (m) => m.repair_request_id === req.repair_request_id
      )}
      technicians={technicians}
      role="maintenance technician"
      />
    ))}


      {/* ปุ่มรายงานผล (แสดงเมื่อทุกงาน Closed) */}
      {allDone && (
        <div className="mt-8 pb-8 flex justify-center">
          <button
            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow"
            onClick={handleReportAll}
          >
            รายงานผล
          </button>
        </div>
      )}
    </div>
  );
}
