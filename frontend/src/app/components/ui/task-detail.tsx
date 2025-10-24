  'use client';

  import { useEffect, useState } from "react";
  import { Button } from "./button";
  import { Dialog } from "./dialog";
  import { StatusBadge } from "./status-badge";
  import { RepairTaskStatus } from "../../enum/repair-task-status.enum";
  import { useRepairTaskAction } from "@/app/hooks/repair-tasks/useRepairTaskAction";
  import type { SparePart } from "../../dto/spare-part.dto";
  import type { Machine } from "../../dto/machine.dto";
  import type { RepairTask } from "../../dto/repair-task.dto";

  type TaskDetailProps = {
    task: any;
    machine?: any | null;
    parts: SparePart[];
    role: "MM" | "MT" | "ST";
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
    const {performTaskAction, loading, error, success} = useRepairTaskAction();

    const repairRequestId = task.repair_request_id ?? task.repairRequestId ?? 0;
    // ✅ handle snake_case fields gracefully
    const taskNo = task.task_no ?? task.taskNo ?? 0;
    const technicianId = task.technician_id ?? task.technicianId ?? "Unknown";
    const taskStatus = task.task_status ?? task.taskStatus ?? RepairTaskStatus.NEW;
    const startTime = task.start_time ?? task.startTime;
    const endTime = task.end_time ?? task.endTime;

    // ✅ handle machine object safely
    const machineData = machine ?? task.machine ?? null;
    const serialNo = machineData?.serial_no ?? machineData?.serialNo ?? "-";
    const machineName = machineData?.machine_name ?? machineData?.machineName ?? "-";
    const description = machineData?.description ?? "-";
    const expectedDate =
      machineData?.expected_date ?? machineData?.expectedDate ?? null;

    // ✅ Update part quantity
    const handlePartChange = (partId: number, qty: number) => {
      const updated = tempParts.map((p) =>
        String(p.partId) === String(partId) ? { ...p, quantity: qty } : p
      );
      setTempParts(updated);
      onSaveParts(taskNo, updated.filter((p) => p.quantity > 0));
    };

    const selectedParts = tempParts.filter((p) => p.quantity > 0);

    const handleAcceptTask = async () => {
      if (loading) return;
      await performTaskAction("accept", taskNo);
      alert("รับงานสำเร็จแล้ว");
    };
    
  const handleRequestParts = async () => {
      const items = tempParts
        .filter((p) => p.quantity > 0)
        .map((p) => ({
          partId: p.partId,
          quantity: p.quantity,
        }));

      await performTaskAction("request-spare-part", taskNo, {
        repairRequestId,
        items,
      });
      alert("ส่งคำขอเบิกอะไหล่เรียบร้อย");
    };

    useEffect(() => {
      if (success) {
        onUpdateStatus(taskNo, RepairTaskStatus.IN_PROGRESS);
      }
    }, [success]);


    return (
      <div className="max-w-4xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4 space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-700">TASK-{taskNo}</h1>
            <p className="text-lg">Technician ID: {technicianId}</p>
          </div>
          <StatusBadge type="task" status={taskStatus} />
        </div>

        {/* Machine Info */}
        {machineData ? (
          <div className="space-y-1">
            <p className="text-sm font-semibold">Machine Info</p>
            <p className="text-sm">Serial No: {serialNo}</p>
            <p className="text-sm">Name: {machineName}</p>
            <p className="text-sm">Description: {description}</p>
            <p className="text-sm">
              Expected Date:{" "}
              {expectedDate
                ? new Date(expectedDate).toLocaleDateString()
                : "-"}
            </p>
            {/* {machineData.repair_status && (
              <p className="text-sm">
                Status:{" "}
                <span
                  className={
                    machineRepairStatusMap[machineData.repair_status]?.color
                  }
                >
                  {machineRepairStatusMap[machineData.repair_status]?.label}
                </span>
              </p>
            )} */}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic">No machine information.</p>
        )}

        {/* Dates */}
        <div className="text-sm text-gray-500">
          <p>
            Start: {startTime ? new Date(startTime).toLocaleString() : "N/A"}
          </p>
          <p>End: {endTime ? new Date(endTime).toLocaleString() : "---"}</p>
        </div>

        {/* Spare Parts Table */}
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
                    <tr key={p.partId}>
                      <td className="px-4 py-2 border-b">{p.partName}</td>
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
          {role === "MT" && taskStatus === RepairTaskStatus.NEW && (
            <Button
              disabled={loading}
              className="bg-yellow-400 hover:bg-yellow-500 text-white"
              onClick={handleAcceptTask}
            >
              {loading ? 'กำลังดำเนินการ...' : 'รับงานย่อย'}
            </Button>
          )}

          {role === "MT" && taskStatus === RepairTaskStatus.IN_PROGRESS && (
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
                  onClick={() => {
                    const needPurchase = selectedParts.some(
                      (p) => p.quantity > p.available
                    );
                    if (needPurchase) {
                      setOpenConfirmPurchase(true);
                    } else {
                      onUpdateStatus(
                        taskNo,
                        RepairTaskStatus.WAITING_FOR_APPROVE
                      );
                    }
                  }}
                >
                  ขอเบิกอะไหล่
                </Button>
              )}

              <Button
                className="bg-green-700 hover:bg-green-800 text-white"
                onClick={() => onUpdateStatus(taskNo, RepairTaskStatus.COMPLETE)}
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
                key={p.partId}
                className="flex items-center justify-between gap-2"
              >
                <span>
                  {p.partName}{" "}
                  <span className="text-gray-500 text-sm">
                    (Available: {p.available})
                  </span>
                </span>
                <input
                  type="number"
                  min={0}
                  value={p.quantity}
                  onChange={(e) =>
                    handlePartChange(parseInt(p.partId), parseInt(e.target.value) || 0)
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
                  onUpdateStatus(taskNo, RepairTaskStatus.WAITING_FOR_PURCHASE);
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