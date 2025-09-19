'use client';

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type MachineRequest = {
  machineId: number;
  selectedTech?: string;
  description: string;
  deadline: string;
};

type Request = {
  id: number;
  machines: MachineRequest[];
  requestedBy: string;
  status: number; // 0-6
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

  // รับคำขอ
  const handleAccept = () => setStatus(1);

  // บันทึกช่างซ่อม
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

  // จ่ายงาน
  const handleDispatch = () => {
    const incompleteMachines = request.machines.filter(m => !m.selectedTech);
    if (incompleteMachines.length > 0) {
      alert("กรุณาเลือกช่างซ่อมให้ครบทุกเครื่องจักรก่อนจ่ายงาน");
      return;
    }
    setStatus(2);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* REQ Code & Status */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">REQ-{request.id}</h1>
          <p className="text-lg">{request.requestedBy}</p>
        </div>
        <span
          className={`px-4 py-2 rounded-lg text-sm font-medium shadow ${statusMap[status].color}`}
        >
          {statusMap[status].label}
        </span>
      </div>

      {/* ปุ่มรับคำขอ → เฉพาะ maintenance manager */}
      {status === 0 && role === "maintenance manager" && (
        <div className="pt-4">
          <Button className="bg-blue-400 hover:bg-blue-500 text-white" onClick={handleAccept}>
            กดรับคำขอ
          </Button>
        </div>
      )}

      {/* เครื่องจักร */}
      {request.machines.map((m, index) => (
        <div key={m.machineId} className="border-b pb-3 mt-2">
          <p className="font-medium text-gray-700">เครื่องจักร: {m.machineId}</p>
          <p className="text-sm">{m.description}</p>
          <p className="text-sm text-gray-500">
            Deadline: {new Date(m.deadline).toLocaleString()}
          </p>

          {/* เลือกช่างซ่อม → เฉพาะ maintenance manager */}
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

      {/* ปุ่มจ่ายงาน → เฉพาะ maintenance manager */}
      {status === 1 && role === "maintenance manager" && request.machines.some(m => m.selectedTech) && (
        <div className="pt-4">
          <Button className="bg-yellow-400 hover:bg-yellow-500 text-white" onClick={handleDispatch}>
            จ่ายงาน
          </Button>
        </div>
      )}

      {/* Dialog เลือกช่าง */}
      <Dialog
        title="เลือกช่างซ่อมบำรุง"
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button onClick={handleAssign} className="bg-green-400 hover:bg-green-500 text-white">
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

export const statusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Accepted", color: "bg-blue-100 text-blue-700" },
  2: { label: "Assigned", color: "bg-indigo-100 text-indigo-700" },
  3: { label: "In Progress", color: "bg-yellow-100 text-yellow-700" },
  4: { label: "Waiting for Approve", color: "bg-purple-100 text-purple-700" },
  5: { label: "Rework", color: "bg-red-100 text-red-700" },
  6: { label: "Complete", color: "bg-green-100 text-green-700" },
  7: { label: "Reported", color: "bg-teal-100 text-teal-700"},
  8: { label: "Closed", color: "bg-gray-800 text-white" },

};
