"use client";

import { useMemo, useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { StatusBadge } from "./status-badge";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { User } from "@/app/dto/user.dto";
import { useAcceptRepairRequest } from "@/app/hooks/repair-requests/useAcceptRepairRequest";

type RequestDetailProps = {
  request: RepairRequest;
  machines: (MachineReqList & {
    selectedTech?: string | null;
  })[];
  technicians: User[];
  role: "MM" | "PM" | "MT" | "ST";
};

export function RequestDetail({
  request,
  machines,
  technicians,
  role,
}: RequestDetailProps) {
  // Be robust to either camelCase or snake_case id
  const reqId = request.repairRequestId;

  // Be robust to either string status or enum
  const initialStatus = useMemo<RepairRequestStatus>(() => {
    const s =
      (request as any).status ??
      (request as any).request_status ??
      RepairRequestStatus.NEW;
    return s as RepairRequestStatus;
  }, [request]);

  const [status, setStatus] = useState<RepairRequestStatus>(initialStatus);
  const { acceptRepairRequest } = useAcceptRepairRequest();

  // --- Technician dialog state ---
  const [techDialogOpen, setTechDialogOpen] = useState(false);
  const [tempTechSelection, setTempTechSelection] = useState<string | null>(null);
  const [currentMachineIndex, setCurrentMachineIndex] = useState<number | null>(
    null
  );
  // --- Flow Actions ---
  const handleAccept = () => acceptRepairRequest(reqId);
  const handleDispatch = () => setStatus(RepairRequestStatus.IN_PROGRESS);
  const handleSubmitResult = () =>
    setStatus(RepairRequestStatus.WAITING_FOR_APPROVAL);
  const handleApprove = () => setStatus(RepairRequestStatus.CLOSED);
  const handleReject = () => setStatus(RepairRequestStatus.REWORK);
  const handleReworkDispatch = () => setStatus(RepairRequestStatus.IN_PROGRESS);

  // --- Technician Assign ---
  const openTechDialog = (machineIdx: number) => {
    setCurrentMachineIndex(machineIdx);
    setTempTechSelection(machines[machineIdx].selectedTech || null);
    setTechDialogOpen(true);
  };

  const handleAssignTech = () => {
    if (!tempTechSelection) {
      alert("กรุณาเลือกช่างซ่อมบำรุง");
      return;
    }
    if (currentMachineIndex !== null) {
      machines[currentMachineIndex].selectedTech = tempTechSelection;
    }
    setTechDialogOpen(false);
  };

  // Helpers
  const fmtDateTime = (v?: string | Date | null) => {
    if (!v) return "-";
    const d = v instanceof Date ? v : new Date(v);
    return Number.isNaN(+d) ? "-" : d.toLocaleString();
  };

  const machineHasTech = (m: MachineReqList & { selectedTech?: string | null }) =>
    Boolean(m.selectedTech);

  return (
  <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
    {/* Header */}
    <div className="flex justify-between items-center border-b pb-3">
      <div>
        <h1 className="text-xl font-bold text-gray-700">
          คำขอซ่อม REQ-{reqId}
        </h1>
        <p className="text-sm text-gray-600">
          วันที่แจ้งซ่อม: {fmtDateTime(request.requestDate)}
        </p>
      </div>
      <StatusBadge type="repair" status={status} />
    </div>

    {/* Request Information */}
    <div className="grid grid-cols-2 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm border-b pb-3">
      <div>
        <span className="font-medium text-gray-700">ผู้แจ้ง:</span>{" "}
        <span className="text-gray-800">
          {request.requestedBy}
        </span>
      </div>
      <div>
        <span className="font-medium text-gray-700">ผู้รับผิดชอบ:</span>{" "}
        <span className="text-gray-800">
          {request.requestTo}
        </span>
      </div>
    </div>

    {/* Machines */}
    {machines.length === 0 ? (
      <div className="text-gray-500 text-sm italic">
        ไม่มีเครื่องจักรในคำขอนี้
      </div>
    ) : (
      machines.map((m, index) => (
        <div
          key={`${m.machineId}-${index}`}
          className="border-b pb-3 mt-2"
        >
          <p className="font-medium text-gray-700">
            เครื่องจักร: {m.machineId}
          </p>
          <p className="text-sm">{m.description ?? "-"}</p>
          <p className="text-sm text-gray-500">
            Deadline: {fmtDateTime((m as any).expectedDate)}
          </p>

          {/* Action buttons */}
          <div className="flex gap-2 mt-2 flex-wrap">
            {/* Assign Technician */}
            {status === RepairRequestStatus.ACCEPTED &&
              role === "MM" && (
                <Button
                  className="bg-indigo-400 hover:bg-indigo-500 text-white"
                  onClick={() => openTechDialog(index)}
                >
                  เลือกช่างซ่อม
                </Button>
              )}
          </div>

          {/* Assigned Technician (read) */}
          {m.selectedTech && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded mt-2 inline-block">
              ช่างซ่อมบำรุง: TEC-{String(m.selectedTech).padStart(3, "0")}{" "}
              {
                technicians.find(
                  (t) => String(t.userId) === String(m.selectedTech)
                )?.name
              }
            </span>
          )}
        </div>
      ))
    )}

      {/* Flow buttons */}
      {status === RepairRequestStatus.NEW &&
        role === "MM" && (
          <Button className="bg-blue-500 text-white" onClick={handleAccept}>
            รับเรื่องแจ้งซ่อม
          </Button>
        )}

      {status === RepairRequestStatus.ACCEPTED &&
        role === "MM" &&
        machines.every((m) => machineHasTech(m)) && (
          <div className="pt-4">
            <Button
              className="bg-indigo-500 hover:bg-indigo-600 text-white"
              onClick={handleDispatch}
            >
              แจกจ่ายงานย่อย
            </Button>
          </div>
        )}

      {status === RepairRequestStatus.IN_PROGRESS &&
        role === "MM" && (
          <Button
            className="bg-yellow-500 text-white"
            onClick={handleSubmitResult}
          >
            ส่งผลการซ่อมทั้งหมด
          </Button>
        )}

      {status === RepairRequestStatus.WAITING_FOR_APPROVAL &&
        role === "PM" && (
          <div className="flex gap-2">
            <Button className="bg-green-500 text-white" onClick={handleApprove}>
              อนุมัติ
            </Button>
            <Button className="bg-red-500 text-white" onClick={handleReject}>
              ปฏิเสธ
            </Button>
          </div>
        )}

      {status === RepairRequestStatus.REWORK &&
        role === "MM" && (
          <Button
            className="bg-indigo-500 text-white"
            onClick={handleReworkDispatch}
          >
            รับเรื่องแก้ไข
          </Button>
        )}

      {/* Technician Select Dialog */}
      <Dialog
        title="เลือกช่างซ่อมบำรุง"
        open={techDialogOpen}
        onOpenChange={setTechDialogOpen}
        footer={
          <Button onClick={handleAssignTech} className="bg-green-500 text-white">
            บันทึก
          </Button>
        }
      >
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {technicians.map((t) => (
            <label key={t.userId} className="flex items-center gap-2">
              <input
                type="radio"
                name="technician"
                value={t.userId}
                checked={tempTechSelection === String(t.userId)}
                onChange={() => setTempTechSelection(String(t.userId))}
              />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
