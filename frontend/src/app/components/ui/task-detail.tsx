"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { StatusBadge } from "./status-badge";

import { repairTaskStatusMap, machineStatusMap, machineRepairStatusMap } from "../../utils/status-map";
import { RepairTaskStatus } from "../../enum/repair-task-status.enum";

import type { SparePart } from "../../dto/spare-part.dto";
import type { Machine } from "../../dto/machine.dto";
import type { RepairTask } from "../../dto/repair-task.dto";

type TaskDetailProps = {
  task: RepairTask;
  machine: Machine;
  parts: SparePart[];
  role: "manager" | "technician" | "storage";
  onUpdateStatus: (taskId: number, newStatus: RepairTaskStatus) => void;
  onSaveParts: (taskId: number, parts: SparePart[]) => void;
};

export function TaskDetail({
  task,
  machine,
  parts,
  role,
  onUpdateStatus,
  onSaveParts,
}: TaskDetailProps) {
  const [openManageParts, setOpenManageParts] = useState(false);
  const [tempParts, setTempParts] = useState<SparePart[]>(parts);
  const [openConfirmPurchase, setOpenConfirmPurchase] = useState(false);

  // ✅ update quantity
  const handlePartChange = (partId: string, qty: number) => {
    const updated = tempParts.map((p) =>
      p.part_id === partId ? { ...p, quantity: qty } : p
    );
    setTempParts(updated);
    onSaveParts(task.task_no, updated.filter((p) => p.quantity > 0));
  };

  // ✅ selected parts only
  const selectedParts = tempParts.filter((p) => p.quantity > 0);

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">
            TASK-{task.task_no}
          </h1>
          <p className="text-lg">Technician ID: {task.technician_id}</p>
        </div>
        <StatusBadge type="task" status={task.task_status} />
      </div>

      {/* Machine Info */}
      <div className="space-y-1">
        <p className="text-sm font-semibold">Machine Info</p>
        <p className="text-sm">Serial No: {machine.sgerialNo}</p>
        <p className="text-sm">Name: {machine.machineName}</p>
        <p className="text-sm">Type: {machine.machineType}</p>
        <p className="text-sm">
          Status:{" "}
          <span className={machineRepairStatusMap[machine.repairStatus].color}>
            {machineRepairStatusMap[machine.repairStatus].label}
          </span>
        </p>
      </div>

      {/* Dates */}
      <div className="text-sm text-gray-500">
        <p>
          Start:{" "}
          {task.start_date
            ? new Date(task.start_date).toLocaleString()
            : "N/A"}
        </p>
        <p>
          End:{" "}
          {task.end_date
            ? new Date(task.end_date).toLocaleString()
            : "---"}
        </p>
      </div>

      {/* Spare Parts */}
      {selectedParts.length > 0 && (
        <div className="mt-2">
          <p className="font-medium text-gray-600 mb-1">Spare Parts:</p>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">
                    Part Name
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">
                    Qty
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">
                    Unit
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">
                    Available
                  </th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">
                    Shortage
                  </th>
                </tr>
              </thead>
              <tbody>
                {selectedParts.map((p) => (
                  <tr key={p.part_id}>
                    <td className="px-4 py-2 border-b">{p.part_name}</td>
                    <td className="px-4 py-2 border-b">{p.quantity}</td>
                    <td className="px-4 py-2 border-b">{p.unit}</td>
                    <td className="px-4 py-2 border-b">{p.available}</td>
                    <td className="px-4 py-2 border-b text-red-600">
                      {p.quantity > p.available ? p.quantity - p.available : 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="pt-4 flex gap-2 flex-wrap">
        {role === "technician" &&
          task.task_status === RepairTaskStatus.NEW && (
            <Button
              className="bg-yellow-400 hover:bg-yellow-500 text-white"
              onClick={() =>
                onUpdateStatus(task.task_no, RepairTaskStatus.IN_PROGRESS)
              }
            >
              รับงานย่อย
            </Button>
          )}

        {role === "technician" &&
          task.task_status === RepairTaskStatus.IN_PROGRESS && (
            <>
              <Button
                className="bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => setOpenManageParts(true)}
              >
                จัดการอะไหล่
              </Button>
              {selectedParts.some((p) => p.quantity > 0) && (
                <Button
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => {
                    const needPurchase = selectedParts.some(
                      (p) => p.quantity > p.available
                    );
                    if (needPurchase) {
                      setOpenConfirmPurchase(true);
                    } else {
                      onUpdateStatus(
                        task.task_no,
                        RepairTaskStatus.WAITING_FOR_APPROVAL
                      );
                    }
                  }}
                >
                  ขอเบิกอะไหล่
                </Button>
              )}
              <Button
                className="bg-green-700 hover:bg-green-800 text-white"
                onClick={() =>
                  onUpdateStatus(task.task_no, RepairTaskStatus.CLOSED)
                }
              >
                ส่งผลการซ่อมงานย่อย
              </Button>
            </>
          )}
      </div>

      {/* Dialog Manage Parts */}
      <Dialog
        title="จัดการอะไหล่"
        open={openManageParts}
        onOpenChange={setOpenManageParts}
      >
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {tempParts.map((p) => (
            <div
              key={p.part_id}
              className="flex items-center justify-between gap-2"
            >
              <span>
                {p.part_name}{" "}
                <span className="text-gray-500 text-sm">
                  (Available: {p.available})
                </span>
              </span>
              <input
                type="number"
                min={0}
                value={p.quantity}
                onChange={(e) =>
                  handlePartChange(p.part_id, parseInt(e.target.value) || 0)
                }
                className="w-20 border px-2 py-1 rounded"
              />
            </div>
          ))}
        </div>
      </Dialog>

      {/* Dialog Confirm Purchase */}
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
              onClick={() => {
                onUpdateStatus(
                  task.task_no,
                  RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE
                );
                setOpenConfirmPurchase(false);
              }}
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
