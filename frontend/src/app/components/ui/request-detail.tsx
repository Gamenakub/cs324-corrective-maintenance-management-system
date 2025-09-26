'use client';

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { repairStatusMap } from "../../utils/status";
import { StatusBadge } from "./status-badge";
import { Printer } from "lucide-react";

type MachineRepair = {
  machineId: number;
  selectedTech?: string;
  description: string;
  deadline: string;
};

type Request = {
  id: number;
  machines: MachineRepair[];
  repairedBy: string;
  status: number;
};

type Technician = {
  id: number;
  name: string;
};

type RequestDetailProps = {
  request: Request;
  technicians: Technician[];
  role: "maintenance manager" | "production manager";
};

export function RequestDetail({ request, technicians, role }: RequestDetailProps) {
  const [status, setStatus] = useState<number>(request.status);
  const [open, setOpen] = useState(false);
  const [tempTechSelection, setTempTechSelection] = useState<string | null>(null);
  const [currentMachineIndex, setCurrentMachineIndex] = useState<number | null>(null);

  // Flow Actions
  const handleAccept = () => setStatus(1); // New -> Accepted
  const handleDispatch = () => setStatus(2); // Accepted -> In Progress
  const handleSubmitResult = () => setStatus(4); // In Progress -> Waiting for Approve
  const handleApprove = () => setStatus(6); // Waiting for Approve -> Closed
  const handleReject = () => setStatus(5); // Waiting for Approve -> Rework
  const handleReworkDispatch = () => setStatus(2); // Rework -> In Progress

  // Assign Technician
  const handleAssign = () => {
    if (tempTechSelection === null) {
      alert("กรุณาเลือกช่างซ่อมบำรุง");
      return;
    }
    if (currentMachineIndex !== null) {
      request.machines[currentMachineIndex].selectedTech = tempTechSelection;
    }
    setOpen(false);
  };

  const handleOpenPDF = () => {
    // You can adjust the path to match your routes
    const url = `/form/maintenance-report?requestId=${request.id}`;
    window.open(url, "_blank");
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">REQ-{request.id}</h1>
          <p className="text-lg">{request.repairedBy}</p>
        </div>
        <StatusBadge type="repair" status={status} />
      </div>

      {/* เครื่องจักร */}
      {request.machines.map((m, index) => (
        <div key={m.machineId} className="border-b pb-3 mt-2">
          <p className="font-medium text-gray-700">เครื่องจักร: {m.machineId}</p>
          <p className="text-sm">{m.description}</p>
          <p className="text-sm text-gray-500">
            Deadline: {new Date(m.deadline).toLocaleString()}
          </p>

          {/* ปุ่มเลือกช่างซ่อม → เฉพาะ maintenance manager และสถานะ Accepted */}
          {status === 1 && role === "maintenance manager" && (
            <div className="flex gap-2 mt-2">
              <Button
                className="bg-indigo-400 hover:bg-indigo-500 text-white"
                onClick={() => {
                  setCurrentMachineIndex(index);
                  setTempTechSelection(m.selectedTech || null);
                  setOpen(true);
                }}
              >
                เลือกช่างซ่อม
              </Button>
            </div>
          )}

          {/* แสดงช่างที่เลือกแล้ว */}
          {m.selectedTech && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded mt-1 inline-block">
              ช่างซ่อมบำรุง: TEC-{String(m.selectedTech).padStart(3, "0")}{" "}
              {technicians.find((t) => t.id === Number(m.selectedTech))?.name}
            </span>
          )}
        </div>
      ))}

      {/* Action Buttons ตาม flow */}
      {status === 0 && role === "maintenance manager" && (
        <Button className="bg-blue-500 text-white" onClick={handleAccept}>
          รับเรื่องแจ้งซ่อม
        </Button>
      )}

      {/* ปุ่มแจกจ่ายงานย่อย → แสดงเมื่อเลือกช่างครบทุกเครื่อง */}
      {status === 1 &&
        role === "maintenance manager" &&
        request.machines.every((m) => m.selectedTech) && (
          <div className="pt-4">
            <Button
              className="bg-indigo-500 hover:bg-indigo-600 text-white"
              onClick={handleDispatch}
            >
              แจกจ่ายงานย่อย
            </Button>
          </div>
        )}

      {status === 3 && role === "maintenance manager" && (
        <Button className="bg-yellow-500 text-white" onClick={handleSubmitResult}>
          ส่งผลการซ่อมทั้งหมด
        </Button>
      )}

      {status === 4 && role === "production manager" && (
        <div className="flex gap-2">
          <Button className="bg-green-500 text-white" onClick={handleApprove}>
            อนุมัติ
          </Button>
          <Button className="bg-red-500 text-white" onClick={handleReject}>
            ปฏิเสธ
          </Button>
        </div>
      )}

      {status === 5 && role === "maintenance manager" && (
        <Button className="bg-indigo-500 text-white" onClick={handleReworkDispatch}>
          รับเรื่องแก้ไข
        </Button>
      )}

       {/* ✅ Show PDF button when Closed (status === 6) */}
          {status === 6 ? (
            <Button
              onClick={handleOpenPDF}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1"
              title="เปิดรายงานการซ่อม (PDF)"
            >
              <Printer size={16} /> PDF
            </Button>
          ) : null}

      {/* Dialog Assign */}
      <Dialog
        title="เลือกช่างซ่อมบำรุง"
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button onClick={handleAssign} className="bg-green-500 text-white">
            บันทึก
          </Button>
        }
      >
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {technicians.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input
                type="radio"
                name="technician"
                value={t.id}
                checked={tempTechSelection === String(t.id)}
                onChange={() => setTempTechSelection(String(t.id))}
              />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
