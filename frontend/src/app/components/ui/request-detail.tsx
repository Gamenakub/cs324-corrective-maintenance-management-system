"use client";

import { useMemo, useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { StatusBadge } from "./status-badge";
import { Printer } from "lucide-react";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { User } from "@/app/dto/user.dto";
import type { SparePart } from "@/app/dto/spare-part.dto";

type RequestDetailProps = {
  request: RepairRequest;
  machines: (MachineReqList & {
    selectedTech?: string | null;
    selectedParts?: string[]; // partId[]
  })[];
  technicians: User[];
  spareParts?: SparePart[]; // ✅ new
  role: "maintenance manager" | "production manager" | "maintenance technician";
};

export function RequestDetail({
  request,
  machines,
  technicians,
  spareParts = [],
  role,
}: RequestDetailProps) {
  // Be robust to either camelCase or snake_case id
  const reqId = useMemo(
    () =>
      (request as any).repairRequestId ??
      (request as any).repair_request_id ??
      (request as any).id ??
      "N/A",
    [request]
  );

  // Be robust to either string status or enum
  const initialStatus = useMemo<RepairRequestStatus>(() => {
    const s =
      (request as any).status ??
      (request as any).request_status ??
      RepairRequestStatus.NEW;
    return s as RepairRequestStatus;
  }, [request]);

  const [status, setStatus] = useState<RepairRequestStatus>(initialStatus);

  // --- Technician dialog state ---
  const [techDialogOpen, setTechDialogOpen] = useState(false);
  const [tempTechSelection, setTempTechSelection] = useState<string | null>(null);
  const [currentMachineIndex, setCurrentMachineIndex] = useState<number | null>(
    null
  );

  // --- Parts dialog state ---
  const [partsDialogOpen, setPartsDialogOpen] = useState(false);
  const [tempPartsSelection, setTempPartsSelection] = useState<string[]>([]);

  // --- Flow Actions ---
  const handleAccept = () => setStatus(RepairRequestStatus.ACCEPTED);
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

  // --- Spare Parts Select ---
  const openPartsDialog = (machineIdx: number) => {
    setCurrentMachineIndex(machineIdx);
    setTempPartsSelection(machines[machineIdx].selectedParts ?? []);
    setPartsDialogOpen(true);
  };

  const toggleTempPart = (partId: string, checked: boolean) => {
    setTempPartsSelection((prev) =>
      checked ? [...new Set([...prev, partId])] : prev.filter((id) => id !== partId)
    );
  };

  const handleAssignParts = () => {
    if (currentMachineIndex !== null) {
      machines[currentMachineIndex].selectedParts = [...tempPartsSelection];
    }
    setPartsDialogOpen(false);
  };

  const handleOpenPDF = () => {
    const url = `/form/maintenance-report?requestId=${reqId}`;
    window.open(url, "_blank");
  };

  // Helpers
  const fmtDateTime = (v?: string | Date | null) => {
    if (!v) return "-";
    const d = v instanceof Date ? v : new Date(v);
    return Number.isNaN(+d) ? "-" : d.toLocaleString();
  };

  const machineHasTech = (m: MachineReqList & { selectedTech?: string | null }) =>
    Boolean(m.selectedTech);

  const machinePartsLabel = (parts?: string[]) => {
    if (!parts?.length) return "-";
    return parts
      .map((pid) => {
        const p = spareParts.find((sp) => sp.partId === pid);
        return p ? `${p.partName} (${p.partId})` : pid;
      })
      .join(", ");
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">REQ-{reqId}</h1>
        </div>
        <StatusBadge type="repair" status={status} />
      </div>

      {/* Machines */}
      {machines.map((m, index) => (
        <div key={`${m.serialNo}-${index}`} className="border-b pb-3 mt-2">
          <p className="font-medium text-gray-700">
            เครื่องจักร: {m.serialNo}
          </p>
          <p className="text-sm">{m.description ?? "-"}</p>
          <p className="text-sm text-gray-500">
            Deadline: {fmtDateTime(m.expectedDate as any)}
          </p>

          {/* Selected parts (read) */}
          <div className="mt-2 text-sm">
            <span className="font-medium">อะไหล่ที่เลือก: </span>
            {machinePartsLabel(m.selectedParts)}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mt-2 flex-wrap">
            {/* Assign Technician */}
            {status === RepairRequestStatus.ACCEPTED &&
              role === "maintenance manager" && (
                <Button
                  className="bg-indigo-400 hover:bg-indigo-500 text-white"
                  onClick={() => openTechDialog(index)}
                >
                  เลือกช่างซ่อม
                </Button>
              )}

            {/* Select Spare Parts */}
            {role !== "production manager" && (
              <Button
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
                onClick={() => openPartsDialog(index)}
              >
                เลือกอะไหล่
              </Button>
            )}
          </div>

          {/* Assigned Technician (read) */}
          {m.selectedTech && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded mt-2 inline-block">
              ช่างซ่อมบำรุง: TEC-{String(m.selectedTech).padStart(3, "0")}{" "}
              {
                technicians.find(
                  (t) => String(t.user_id) === String(m.selectedTech)
                )?.name
              }
            </span>
          )}
        </div>
      ))}

      {/* Flow buttons */}
      {status === RepairRequestStatus.NEW &&
        role === "maintenance manager" && (
          <Button className="bg-blue-500 text-white" onClick={handleAccept}>
            รับเรื่องแจ้งซ่อม
          </Button>
        )}

      {status === RepairRequestStatus.ACCEPTED &&
        role === "maintenance manager" &&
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
        role === "maintenance manager" && (
          <Button
            className="bg-yellow-500 text-white"
            onClick={handleSubmitResult}
          >
            ส่งผลการซ่อมทั้งหมด
          </Button>
        )}

      {status === RepairRequestStatus.WAITING_FOR_APPROVAL &&
        role === "production manager" && (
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
        role === "maintenance manager" && (
          <Button
            className="bg-indigo-500 text-white"
            onClick={handleReworkDispatch}
          >
            รับเรื่องแก้ไข
          </Button>
        )}

      {/* PDF button */}
      {status === RepairRequestStatus.CLOSED && (
        <Button
          onClick={handleOpenPDF}
          className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1"
          title="เปิดรายงานการซ่อม (PDF)"
        >
          <Printer size={16} /> PDF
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
            <label key={t.user_id} className="flex items-center gap-2">
              <input
                type="radio"
                name="technician"
                value={t.user_id}
                checked={tempTechSelection === String(t.user_id)}
                onChange={() => setTempTechSelection(String(t.user_id))}
              />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </Dialog>

      {/* Spare Parts Select Dialog */}
      <Dialog
        title="เลือกอะไหล่สำหรับงานนี้"
        open={partsDialogOpen}
        onOpenChange={setPartsDialogOpen}
        footer={
          <Button onClick={handleAssignParts} className="bg-green-500 text-white">
            บันทึก
          </Button>
        }
      >
        {spareParts.length === 0 ? (
          <div className="text-sm text-gray-500">ไม่มีรายการอะไหล่</div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {spareParts.map((p) => (
              <label key={p.partId} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={p.partId}
                  checked={tempPartsSelection.includes(p.partId)}
                  onChange={(e) => toggleTempPart(p.partId, e.target.checked)}
                />
                <span className="flex-1">
                  {p.partName} <span className="text-gray-500">({p.partId})</span>
                </span>
                <span className="text-xs text-gray-600">
                  คงเหลือ {p.available} {p.unit}
                </span>
              </label>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  );
}
