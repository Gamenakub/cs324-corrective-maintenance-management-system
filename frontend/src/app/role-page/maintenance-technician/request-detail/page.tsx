"use client";

import { useState } from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { RequestDetail } from "../../../components/ui/request-detail";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { User } from "@/app/dto/user.dto";
import { UserStatus } from "@/app/enum/user-status.enum";
import { UserRole } from "@/app/enum/user-role.enum";

// ✅ Dummy Technicians (camelCase)
const technicians: User[] = [
  {
    userId: "1",
    password: "dummy123",
    name: "นาย ก ช่างไฟ",
    role: UserRole.MT,
    status: UserStatus.ACTIVE,
  },
  {
    userId: "2",
    password: "dummy123",
    name: "นางสาว ข ช่างเครื่อง",
    role: UserRole.MT,
    status: UserStatus.ACTIVE,
  },
  {
    userId: "3",
    password: "dummy123",
    name: "นาย ค ช่างเชื่อม",
    role: UserRole.MT,
    status: UserStatus.ACTIVE,
  },
];

// ✅ Dummy Repair Requests (camelCase)
const mockRepairRequests: RepairRequest[] = [
  {
    repairRequestId: 1,
    requestDate: new Date("2024-03-01"),
    requestedBy: 101,
    requestTo: 201,
    status: RepairRequestStatus.NEW,
  },
  {
    repairRequestId: 2,
    requestDate: new Date("2024-03-02"),
    requestedBy: 102,
    requestTo: 202,
    status: RepairRequestStatus.ACCEPTED,
  },
  {
    repairRequestId: 3,
    requestDate: new Date("2024-03-03"),
    requestedBy: 103,
    requestTo: 203,
    status: RepairRequestStatus.IN_PROGRESS,
  },
  {
    repairRequestId: 4,
    requestDate: new Date("2024-03-04"),
    requestedBy: 104,
    requestTo: 204,
    status: RepairRequestStatus.WAITING_FOR_APPROVAL,
  },
  {
    repairRequestId: 5,
    requestDate: new Date("2024-03-05"),
    requestedBy: 105,
    requestTo: 205,
    status: RepairRequestStatus.REWORK,
  },
  {
    repairRequestId: 6,
    requestDate: new Date("2024-03-06"),
    requestedBy: 106,
    requestTo: 206,
    status: RepairRequestStatus.CLOSED,
  },
];

// ✅ Dummy MachineReqList (camelCase)
const mockMachineReqList: MachineReqList[] = [
  {
    serialNo: "MC-100",
    repairRequestId: 1,
    description: "ตรวจสอบระบบไฟฟ้า",
    expectedDate: new Date("2024-03-20T09:00:00Z"),
  },
  {
    serialNo: "MC-101",
    repairRequestId: 1,
    description: "ตรวจสอบสายพาน",
    expectedDate: new Date("2024-03-20T15:00:00Z"),
  },
  {
    serialNo: "MC-200",
    repairRequestId: 2,
    description: "เปลี่ยนฟิวส์",
    expectedDate: new Date("2024-03-21T10:00:00Z"),
  },
  {
    serialNo: "MC-300",
    repairRequestId: 3,
    description: "ปรับตั้งมอเตอร์",
    expectedDate: new Date("2024-03-22T14:00:00Z"),
  },
  {
    serialNo: "MC-400",
    repairRequestId: 4,
    description: "ตรวจสอบเซนเซอร์",
    expectedDate: new Date("2024-03-23T11:00:00Z"),
  },
  {
    serialNo: "MC-500",
    repairRequestId: 5,
    description: "เชื่อมโครงเหล็กใหม่",
    expectedDate: new Date("2024-03-24T16:00:00Z"),
  },
  {
    serialNo: "MC-600",
    repairRequestId: 6,
    description: "ล้างเครื่องจักร",
    expectedDate: new Date("2024-03-25T13:00:00Z"),
  },
];

export default function Page() {
  // ✅ Adapt RepairRequest + MachineReqList for RequestDetail
  const [requests, setRequests] = useState(() =>
    mockRepairRequests.map((req) => ({
      id: req.repairRequestId,
      requestedBy: `User-${req.requestedBy}`,
      repairedBy: "",
      status: req.status,
      machines: mockMachineReqList.filter(
        (m) => m.repairRequestId === req.repairRequestId
      ),
    }))
  );

  const allDone = requests.every(
    (req) => req.status === RepairRequestStatus.CLOSED
  );

  const handleReportAll = () => {
    setRequests(
      mockRepairRequests.map((req) => ({
        id: req.repairRequestId,
        requestedBy: `User-${req.requestedBy}`,
        repairedBy: "",
        status: req.status,
        machines: mockMachineReqList.filter(
          (m) => m.repairRequestId === req.repairRequestId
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
          key={req.repairRequestId}
          request={req}
          machines={mockMachineReqList.filter(
            (m) => m.repairRequestId === req.repairRequestId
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
