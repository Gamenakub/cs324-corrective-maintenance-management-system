'use client';

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { StatusBadge } from "./status-badge";
import { RepairTaskStatus } from "../../enum/repair-task-status.enum";
import { useRepairTaskAction } from "@/app/hooks/repair-tasks/useRepairTaskAction";
import type { SparePart } from "../../dto/spare-part.dto";

type TaskDetailProps = {
  task: any;
  parts: SparePart[];
  role: "MM" | "MT" | "ST";
};

export function TaskDetail({
  task,
  parts,
  role,
}: TaskDetailProps) {
  const [status, setStatus] = useState(task.taskStatus);
  const [openManageParts, setOpenManageParts] = useState(false);
  const [selectedParts, setSelectedParts] = useState<SparePart[]>([]);
  const [openConfirmPurchase, setOpenConfirmPurchase] = useState(false);
  const [openCompleteDialog, setOpenCompleteDialog] = useState(false);
  const [remark, setRemark] = useState("");
  const { performTaskAction, loading } = useRepairTaskAction();

  const taskNo = task.taskNo;
  const repairRequestId = task.repairRequestId;

  const handleAcceptTask = async () => {
    if (loading) return;
    try {
      await performTaskAction("accept", taskNo);
      alert("รับงานสำเร็จแล้ว");
      setStatus(RepairTaskStatus.IN_PROGRESS);
    } catch (err) {
      console.error(err);
    }
  };

  /** ✅ Request parts */
  const handleRequestParts = async () => {
    if (selectedParts.length === 0) {
      alert("กรุณาเลือกอะไหล่ก่อน");
      return;
    }

    const items = selectedParts.map((p) => ({
      partId: p.partId,
      quantity: p.quantity,
    }));

    // ✅ Check if any requested quantity exceeds available stock
    const hasPurchase = selectedParts.some((p) => p.quantity > p.available);

    try {
      await performTaskAction("request-spare-part", taskNo, {
        repairRequestId,
        items,
      });

      if (hasPurchase) {
        // ✅ Alert for combined request and purchase
        alert("ส่งคำขอเบิกอะไหล่และคำขอซื้ออะไหล่เรียบร้อย");
        setStatus(RepairTaskStatus.WAITING_FOR_PURCHASE);
      } else {
        alert("ส่งคำขอเบิกอะไหล่เรียบร้อย");
        setStatus(RepairTaskStatus.WAITING_FOR_REQUEST);
      }
    } catch (err) {
      console.error("❌ Request spare parts error:", err);
    }
  };

  /** ✅ Toggle part selection */
  const togglePartSelection = (part: SparePart) => {
    setSelectedParts((prev) => {
      const exists = prev.find((p) => p.partId === part.partId);
      if (exists) {
        return prev.filter((p) => p.partId !== part.partId);
      } else {
        return [...prev, { ...part, quantity: 1 }];
      }
    });
  };

  const handleQtyChange = (partId: number, qty: number) => {
    const part = parts.find((p) => String(p.partId) === String(partId));
    if (!part) return;

    setSelectedParts((prev) =>  
      prev.map((p) =>
        String(p.partId) === String(partId) ? { ...p, quantity: qty } : p
      )
    );
  };

  /** ✅ Save selected parts */
  const handleSaveSelectedParts = () => {
    setOpenManageParts(false);
  };

  /** ✅ Handle request click (opens confirm dialog if shortage) */
  const handleRequestClick = () => {
    const needPurchase = selectedParts.some((p) => p.quantity > p.available);
    if (needPurchase) {
      setOpenConfirmPurchase(true);
    } else {
      handleRequestParts();
      setStatus(RepairTaskStatus.WAITING_FOR_REQUEST);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3">
        <div>
          <h1 className="text-xl font-bold text-gray-700">งานซ่อมบำรุง TASK-{taskNo}</h1>
        </div>
        <StatusBadge type="task" status={status} />
      </div>

      {/* Machine info */}
      {task.machine ? (
        <div>
          <div className="space-y-1">
            <p className="text-m font-semibold">รายละเอียดเครื่องจักร</p>
            <p className="text-m">Serial No: {task.machine.serialNo}</p>
            <p className="text-m">ชื่อ: {task.machine.machineName}</p>
            <p className="text-m">คำอธิบาย: {task.machine.description}</p>
          </div>
          <div className="mt-4 space-y-1">
            <p className="text-m font-semibold">ข้อมูลเวลา</p>
            <p className="text-m text-gray-600">เวลาเริ่มต้น: {task.startTime}</p>
            <p className="text-m text-gray-600">เวลาสิ้นสุด: {task.endTime ?? "ยังไม่เสร็จ"}</p>
          </div>
          {task.remark && (
            <div className="mt-3 p-3 bg-gray-50 border rounded">
              <p className="font-semibold text-gray-700">หมายเหตุ:</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">
                {task.remark}
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className="text-m text-gray-500 italic">ไม่มีข้อมูลเครื่องจักร</p>
      )}

      {/* Selected parts */}
      {selectedParts.length > 0 && (
        <div className="mt-2">
          <p className="font-medium text-gray-600 mb-1">อะไหล่ที่เลือก:</p>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium border-b">ชื่ออะไหล่</th>
                  <th className="px-4 py-2 text-left text-sm font-medium border-b">จำนวน</th>
                  <th className="px-4 py-2 text-left text-sm font-medium border-b">พร้อมใช้</th>
                </tr>
              </thead>
              <tbody>
                {selectedParts.map((p) => (
                  <tr key={p.partId}>
                    <td className="px-4 py-2 border-b">{p.partName}</td>
                    <td className="px-4 py-2 border-b">{p.quantity}</td>
                    <td className="px-4 py-2 border-b">{p.available}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="pt-4 flex justify-between items-center flex-wrap gap-2">
        {/* Left group */}
        <div className="flex gap-2 flex-wrap">
          {role === "MT" && status === RepairTaskStatus.NEW && (
            <Button
              disabled={loading}
              className="bg-yellow-400 hover:bg-yellow-500 text-white"
              onClick={handleAcceptTask}
            >
              {loading ? "กำลังดำเนินการ..." : "รับงานย่อย"}
            </Button>
          )}

          {role === "MT" && status === RepairTaskStatus.IN_PROGRESS && (
            <>
              <Button
                className="bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => setOpenManageParts(true)}
              >
                จัดการอะไหล่
              </Button>

              {selectedParts.length > 0 && (
                <Button
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={handleRequestClick}
                  disabled={loading}
                >
                  {loading ? "กำลังส่งคำขอ..." : "ขอเบิกอะไหล่"}
                </Button>
              )}
            </>
          )}
        </div>

        {/* Right group */}
        {role === "MT" && status === RepairTaskStatus.IN_PROGRESS && (
          <Button
            disabled={loading}
            className="bg-emerald-400 hover:bg-yellow-500 text-white"
            onClick={() => setOpenCompleteDialog(true)}
          >
            {loading ? "กำลังดำเนินการ..." : "ส่งงานย่อย"}
          </Button>
        )}
      </div>
      {/* Dialog for remark */}
      <Dialog
        title="ยืนยันการส่งงานย่อย"
        open={openCompleteDialog}
        onOpenChange={setOpenCompleteDialog}
        footer={
          <div className="flex justify-end gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenCompleteDialog(false)}>
              ยกเลิก
            </Button>
            <Button
              className="bg-green-500 text-white"
              disabled={!remark.trim() || loading}
              onClick={async () => {
                try {
                  await performTaskAction("complete", taskNo, { remark });
                  alert("ส่งงานสำเร็จแล้ว");
                  setStatus(RepairTaskStatus.COMPLETED);
                  setOpenCompleteDialog(false);
                  window.location.reload();
                } catch (err) {
                  console.error(err);
                }
              }}
            >
              ยืนยันส่งงาน
            </Button>
          </div>
        }
      >
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            หมายเหตุ / รายละเอียดงานที่ดำเนินการ
          </label>
          <textarea
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            rows={4}
            className="w-full border rounded px-3 py-2 text-sm"
            placeholder="อธิบายรายละเอียดการซ่อมหรือผลการดำเนินการ..."
          />
        </div>
      </Dialog>

      {/* Dialog for part selection */}
      <Dialog
        title="เลือกอะไหล่จากคลัง"
        open={openManageParts}
        onOpenChange={setOpenManageParts}
        footer={
          <div className="flex justify-end gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenManageParts(false)}>
              ยกเลิก
            </Button>
            <Button className="bg-green-500 text-white" onClick={handleSaveSelectedParts}>
              บันทึก
            </Button>
          </div>
        }
      >
        <div className="space-y-3 max-h-72 overflow-y-auto">
          {parts.map((part) => {
            const isSelected = selectedParts.some((p) => p.partId === part.partId);
            const currentQty = selectedParts.find((p) => p.partId === part.partId)?.quantity ?? 0;
            return (
              <div
                key={part.partId}
                className={`flex items-center justify-between gap-2 p-2 rounded border ${
                  isSelected ? "border-blue-400 bg-blue-50" : "border-gray-200"
                }`}
              >
                <div>
                  <p className="font-medium">{part.partName}</p>
                  <p className="text-xs text-gray-500">พร้อมใช้: {part.available}</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => togglePartSelection(part)}
                    className="w-4 h-4 cursor-pointer"
                  />
                  {isSelected && (
                    <input
                      type="number"
                      min={1}
                      value={currentQty}
                      onChange={(e) =>
                        handleQtyChange(parseInt(part.partId), parseInt(e.target.value) || 1)
                      }
                      className="w-20 border px-2 py-1 rounded"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Dialog>

      {/* Confirmation Dialog for Purchase */}
      <Dialog
        title="ยืนยันการขอซื้ออะไหล่"
        open={openConfirmPurchase}
        onOpenChange={setOpenConfirmPurchase}
        footer={
          <div className="flex justify-end gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenConfirmPurchase(false)}>
              ยกเลิก
            </Button>
            <Button
              className="bg-red-500 text-white"
              onClick={() => {
                setOpenConfirmPurchase(false);
                handleRequestParts();
                setStatus(RepairTaskStatus.WAITING_FOR_PURCHASE);
              }}
            >
              ยืนยันการขอซื้อ
            </Button>
          </div>
        }
      >
        <p>มีอะไหล่บางชิ้นที่ขอเกิน stock — ต้องการทำการขอซื้ออะไหล่เพิ่มหรือไม่?</p>
      </Dialog>
    </div>
  );
}
