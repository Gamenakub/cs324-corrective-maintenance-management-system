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

type TaskDetailProps = {
  task: Task;
  role: "manager" | "technician" | "storage";
  onUpdateStatus: (taskId: number, newStatus: number) => void;
  onSaveParts: (taskId: number, parts: SparePart[]) => void;
};

const statusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  2: { label: "Waiting for Approval", color: "bg-yellow-100 text-yellow-700" },
  3: { label: "Waiting for Spare Part", color: "bg-purple-100 text-purple-700" },
  4: { label: "Waiting for Purchase", color: "bg-red-100 text-red-700" },
  5: { label: "Closed", color: "bg-green-100 text-green-700" },
  6: { label: "Spare Part Ready", color: "bg-green-200 text-green-800" }, // 👈 เพิ่มอันนี้
};


const dummyParts: SparePart[] = [
  { id: "p1", name: "มอเตอร์ไฟฟ้า", qty: 0, stock: 3 },
  { id: "p2", name: "สายพาน", qty: 0, stock: 5 },
  { id: "p3", name: "เฟือง", qty: 0, stock: 2 },
  { id: "p4", name: "ลูกปืน", qty: 0, stock: 4 },
  { id: "p5", name: "ใบพัด", qty: 0, stock: 1 },
];

export function TaskDetail({ task, role, onUpdateStatus, onSaveParts }: TaskDetailProps) {
  const [openManageParts, setOpenManageParts] = useState(false);
  const [tempParts, setTempParts] = useState<SparePart[]>(
    task.machine.spareParts.length > 0 ? task.machine.spareParts : dummyParts.map(p => ({ ...p }))
  );
  const [openConfirmPurchase, setOpenConfirmPurchase] = useState(false);

  const handlePartChange = (partId: string, qty: number) => {
    const updated = tempParts.map(p => p.id === partId ? { ...p, qty } : p);
    setTempParts(updated);
    onSaveParts(task.id, updated.filter(p => p.qty > 0));
  };

  // filter เฉพาะอะไหล่ที่เลือก (qty > 0)
  const selectedParts = tempParts.filter(p => p.qty > 0);

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">TASK-{task.id}</h1>
          <p className="text-lg">เครื่องจักร: {task.machine.machineId}</p>
        </div>
        <span
          className={`px-4 py-2 rounded-lg text-sm font-medium shadow ${statusMap[task.status].color}`}
        >
          {statusMap[task.status].label}
        </span>
      </div>

      {/* รายละเอียด */}
      <div className="space-y-1">
        <p className="text-sm">{task.machine.description}</p>
        <p className="text-sm text-gray-500">
          Deadline: {new Date(task.machine.deadline).toLocaleString()}
        </p>
      </div>

      {/* แสดงเฉพาะอะไหล่ที่เลือก */}
      {selectedParts.length > 0 && (
        <div className="mt-2">
            <p className="font-medium text-gray-600 mb-1">Spare Parts:</p>
            <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">ชื่ออะไหล่</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">จำนวน</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Stock</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">ขาด</th>
                </tr>
                </thead>
                <tbody>
                {selectedParts.map((p) => (
                    <tr key={p.id}>
                    <td className="px-4 py-2 border-b">{p.name}</td>
                    <td className="px-4 py-2 border-b">{p.qty}</td>
                    <td className="px-4 py-2 border-b">{p.stock}</td>
                    <td className="px-4 py-2 border-b text-red-600">{p.qty > p.stock ? p.qty - p.stock : 0}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div>
        )}


      {/* แสดงเหตุผลการ Reject */}
      {task.rejectReason && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
          <p className="text-sm text-red-700 font-medium">
            เหตุผลที่ถูกปฏิเสธ: {task.rejectReason}
          </p>
        </div>
      )}

      {/* ปุ่ม Action */}
      <div className="pt-4 flex gap-2 flex-wrap">
        {role === "technician" && task.status === 0 && (
          <Button className="bg-yellow-400 hover:bg-yellow-500 text-white" onClick={() => onUpdateStatus(task.id, 1)}>
            รับงานย่อย
          </Button>
        )}

        {role === "technician" && task.status === 1 && (
          <>
            <Button className="bg-blue-500 hover:bg-blue-600 text-white" onClick={() => setOpenManageParts(true)}>
              จัดการอะไหล่
            </Button>
            {role === "technician" && task.status === 1 && selectedParts.some(p => p.qty > 0) && (
            <Button
                className="bg-green-500 hover:bg-green-600 text-white"
                onClick={() => {
                const chosenParts = selectedParts.filter(p => p.qty > 0);
                const needPurchase = chosenParts.some(p => p.qty > p.stock);
                if (needPurchase) {
                    setOpenConfirmPurchase(true);
                } else {
                    onUpdateStatus(task.id, 2); // Waiting for approval
                }
                }}
            >
                ขอเบิกอะไหล่
            </Button>
            )}


            <Button className="bg-green-700 hover:bg-green-800 text-white" onClick={() => onUpdateStatus(task.id, 5)}>
              เสร็จสิ้น
            </Button>
          </>
        )}

        {role === "storage" && task.status === 2 && (
          <Button className="bg-purple-500 hover:bg-purple-600 text-white" onClick={() => onUpdateStatus(task.id, 3)}>
            จ่ายอะไหล่
          </Button>
        )}

        {role === "technician" && task.status === 6 && (
          <Button
            className="bg-green-500 hover:bg-green-600 text-white"
            onClick={() => onUpdateStatus(task.id, 1)}
          >
            รับอะไหล่
          </Button>
        )}

        {task.rejectReason && (
          <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={() => onUpdateStatus(task.id, 1)}>
            ยืนยันและกลับไปดำเนินการ
          </Button>
        )}
      </div>

      {/* Dialog จัดการอะไหล่ */}
      <Dialog title="จัดการอะไหล่" open={openManageParts} onOpenChange={setOpenManageParts}>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {tempParts.map(p => (
            <div key={p.id} className="flex items-center justify-between gap-2">
              <span>
                {p.name} <span className="text-gray-500 text-sm">(Available: {p.stock})</span>
              </span>
              <input
                type="number"
                min={0}
                value={p.qty}
                onChange={(e) => handlePartChange(p.id, parseInt(e.target.value) || 0)}
                className="w-20 border px-2 py-1 rounded"
              />
            </div>
          ))}
        </div>
      </Dialog>

      {/* Dialog ยืนยันขอซื้อ */}
      <Dialog
        title="ยืนยันการขอซื้ออะไหล่"
        open={openConfirmPurchase}
        onOpenChange={setOpenConfirmPurchase}
        footer={
          <div className="flex gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenConfirmPurchase(false)}>ยกเลิก</Button>
            <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={() => {
              onUpdateStatus(task.id, 4);
              setOpenConfirmPurchase(false);
            }}>
              ยืนยันการขอซื้อ
            </Button>
          </div>
        }
      >
        <p>มีอะไหล่บางชิ้นที่ขอเกิน stock ต้องการทำการขอซื้ออะไหล่เพิ่มหรือไม่?</p>
      </Dialog>
    </div>
  );
}
