"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";

export type SparePart = {
  id: string;
  name: string;
  qty: number;
  stock: number;
};

export type MachineRequest = {
  machineId: number;
  description: string;
  deadline: string;
  spareParts: SparePart[];
};

export type Task = {
  id: number;
  machine: MachineRequest;
  status: number; // 0-5
  rejectReason?: string;
};

type TaskItemProps = {
  task: Task;
  index: number;
  role: "manager" | "technician";
  onAcceptTask: (taskIndex: number) => void;
  onSaveParts: (taskIndex: number, parts: SparePart[]) => void;
  onRequestParts: (taskIndex: number, newStatus: number) => void;
  onConfirmReject: (taskIndex: number) => void;
  onFinishRepair: (taskIndex: number) => void;
};

const statusLabels = [
  "New",
  "In Progress",
  "Waiting for approval",
  "Waiting for Spare part",
  "Waiting for parts purchase",
  "Closed",
];

const availableParts: SparePart[] = [
  { id: "p1", name: "มอเตอร์ไฟฟ้า", qty: 0, stock: 3 },
  { id: "p2", name: "สายพาน", qty: 0, stock: 5 },
  { id: "p3", name: "เฟือง", qty: 0, stock: 2 },
  { id: "p4", name: "ลูกปืน", qty: 0, stock: 4 },
  { id: "p5", name: "ใบพัด", qty: 0, stock: 1 },
];

export function TaskItem({
  task,
  index,
  role,
  onAcceptTask,
  onSaveParts,
  onRequestParts,
  onConfirmReject,
  onFinishRepair,
}: TaskItemProps) {
  const [openManageParts, setOpenManageParts] = useState(false);
  const [openConfirmPurchase, setOpenConfirmPurchase] = useState(false);
  const [tempParts, setTempParts] = useState<SparePart[]>([]);

  const handleSave = () => {
    onSaveParts(index, tempParts.filter((p) => p.qty > 0));
    setOpenManageParts(false);
  };

  const handleRequestParts = () => {
    const overRequest = task.machine.spareParts.some((p) => p.qty > p.stock);
    if (overRequest) {
      setOpenConfirmPurchase(true);
    } else {
      onRequestParts(index, 2); // Waiting for approval
    }
  };

  const confirmPurchase = () => {
    onRequestParts(index, 4); // Waiting for parts purchase
    setOpenConfirmPurchase(false);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4 border">
      <p className="font-medium text-gray-700">
        เครื่องจักร: {task.machine.machineId}
      </p>
      <p className="text-sm">{task.machine.description}</p>
      <p className="text-sm text-gray-500">
        Deadline: {new Date(task.machine.deadline).toLocaleString()}
      </p>
      <p className="text-sm text-gray-700 mt-1">
        Status: <span className="font-medium">{statusLabels[task.status]}</span>
      </p>

      {task.machine.spareParts.length > 0 && (
        <div className="mt-2">
          <p className="font-medium text-gray-600">Spare Parts Requested:</p>
          <ul className="list-disc list-inside text-sm">
            {task.machine.spareParts.map((p) => (
              <li key={p.id}>
                {p.name} × {p.qty}{" "}
                <span className="text-gray-500">(Available: {p.stock})</span>
                {p.qty > p.stock && (
                  <span className="text-red-600 ml-2">
                    ขาด {p.qty - p.stock}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ปุ่มรับงานย่อย */}
      {role === "technician" && task.status === 0 && (
        <div className="mt-2">
          <Button
            className="bg-yellow-400 hover:bg-yellow-500 text-white"
            onClick={() => onAcceptTask(index)}
          >
            รับงานย่อย
          </Button>
        </div>
      )}

      {/* ปุ่มจัดการอะไหล่ + ขอเบิกอะไหล่ */}
      {role === "technician" && task.status === 1 && (
        <div className="mt-2 flex gap-2">
          <Button
            className="bg-blue-400 hover:bg-blue-500 text-white"
            onClick={() => {
              setTempParts(
                task.machine.spareParts.length > 0
                  ? task.machine.spareParts
                  : availableParts.map((p) => ({ ...p, qty: 0 }))
              );
              setOpenManageParts(true);
            }}
          >
            จัดการอะไหล่
          </Button>

          <Button
            className="bg-green-500 hover:bg-green-600 text-white"
            onClick={handleRequestParts}
          >
            ขอเบิกอะไหล่
          </Button>
        </div>
      )}

      {/* ปุ่มซ่อมเสร็จสิ้น */}
      {role === "technician" && task.status === 1 && (
        <div className="mt-2">
          <Button
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => onFinishRepair(index)}
          >
            ซ่อมเสร็จสิ้น (รายงานผล)
          </Button>
        </div>
      )}

      {/* ปุ่มยืนยันกลับ In Progress */}
      {(task.status === 2 || task.status === 4) && task.rejectReason && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
          <p className="text-red-600 text-sm">เหตุผล: {task.rejectReason}</p>
          <Button
            className="mt-2 bg-yellow-400 hover:bg-yellow-500 text-white"
            onClick={() => onConfirmReject(index)}
          >
            ยืนยันกลับไป In Progress
          </Button>
        </div>
      )}

      {/* Dialog จัดการอะไหล่ */}
      <Dialog
        title="จัดการอะไหล่"
        open={openManageParts}
        onOpenChange={setOpenManageParts}
        footer={
          <Button
            onClick={handleSave}
            className="bg-green-400 hover:bg-green-500 text-white"
          >
            บันทึก
          </Button>
        }
      >
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {availableParts.map((p) => {
            const existing =
              tempParts.find((tp) => tp.id === p.id) || { ...p, qty: 0 };
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2"
              >
                <span>
                  {p.name}{" "}
                  <span className="text-gray-500 text-sm">
                    (Available: {p.stock})
                  </span>
                </span>
                <input
                  type="number"
                  min={0}
                  value={existing.qty}
                  onChange={(e) => {
                    const qty = parseInt(e.target.value) || 0;
                    setTempParts((prev) => {
                      const updated = prev.filter((tp) => tp.id !== p.id);
                      return [...updated, { ...p, qty }];
                    });
                  }}
                  className="w-20 border px-2 py-1 rounded"
                />
              </div>
            );
          })}
        </div>
      </Dialog>

      {/* Dialog ยืนยันขอซื้ออะไหล่ */}
      <Dialog
        title="ยืนยันการขอซื้ออะไหล่"
        open={openConfirmPurchase}
        onOpenChange={setOpenConfirmPurchase}
        footer={
          <div className="flex gap-2">
            <Button
              className="bg-gray-300"
              onClick={() => setOpenConfirmPurchase(false)}
            >
              ยกเลิก
            </Button>
            <Button
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={confirmPurchase}
            >
              ยืนยันการขอซื้อ
            </Button>
          </div>
        }
      >
        <p>
          มีอะไหล่บางชิ้นที่ขอเกิน stock ต้องการทำการขอซื้ออะไหล่เพิ่มหรือไม่?
        </p>
      </Dialog>
    </div>
  );
}
