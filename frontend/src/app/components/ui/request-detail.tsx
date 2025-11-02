"use client";

import { useMemo, useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { StatusBadge } from "./status-badge";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import type { MachineReqList } from "@/app/dto/machine.dto";
import type { RepairRequest } from "@/app/dto/repair-request.dto";
import type { User } from "@/app/dto/user.dto";
import { useRepairRequestActions } from "@/app/hooks/repair-requests/useRepairRequestAction";
import { useRepairTaskList } from "@/app/hooks/repair-tasks/useRepairTaskList";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";

type RequestDetailProps = {
  request: RepairRequest;
  machines: (MachineReqList & {
    selectedTech?: string[];
  })[];
  technicians: User[];
  role: "MM" | "PM" | "MT" | "ST";
  tasks?: {
    taskNo: number;
    repairRequestId: number;
    technicianId: string;
    taskStatus: RepairTaskStatus;
    startTime: string | null;
    endTime: string | null;
    remark: string | null;
    machine: {
      machineId: number;
      serialNo: string;
      description: string | null;
      expectedDate: string | null;
      machineName: string;
    } | null;
  }[];
};

export function RequestDetail({
  request,
  machines,
  technicians,
  role,
}: RequestDetailProps) {
  const reqId = request.repairRequestId;

  const initialStatus = useMemo<RepairRequestStatus>(() => {
    const s =
      (request as any).status ??
      (request as any).request_status ??
      RepairRequestStatus.NEW;
    return s as RepairRequestStatus;
  }, [request]);

  const [status, setStatus] = useState<RepairRequestStatus>(initialStatus);
  const { performRepairAction, loading } = useRepairRequestActions();
  const { tasks, loading: taskLoading } = useRepairTaskList(reqId);

  // Dialog states
  const [techDialogOpen, setTechDialogOpen] = useState(false);
  const [tempTechSelection, setTempTechSelection] = useState<string[]>([]);
  const [currentMachineIndex, setCurrentMachineIndex] = useState<number | null>(
    null
  );

  const handleAction = async (
    action:
      | "accept-request"
      | "dispatch"
      | "complete"
      | "accept-result"
      | "reject-result",
    nextStatus: RepairRequestStatus,
    successMsg: string,
    payload?: any
  ) => {
    try {
      await performRepairAction(action, reqId, payload);
      setStatus(nextStatus);
      window.location.reload();
      alert(successMsg);
    } catch (err) {
      console.error(`Action "${action}" failed:`, err);
    }
  };

  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
  const toggleTask = (taskNo: number) => {
    setSelectedTasks((prev) =>
      prev.includes(taskNo)
        ? prev.filter((t) => t !== taskNo)
        : [...prev, taskNo]
    );
  };

  // === Technician Dialog ===
  const openTechDialog = (machineIdx: number) => {
    setCurrentMachineIndex(machineIdx);
    setTempTechSelection(machines[machineIdx].selectedTech ?? []);
    setTechDialogOpen(true);
  };

  const handleAssignTech = () => {
    if (!tempTechSelection || tempTechSelection.length === 0) {
      alert("กรุณาเลือกช่างซ่อมบำรุงอย่างน้อย 1 คน");
      return;
    }
    if (currentMachineIndex !== null) {
      machines[currentMachineIndex].selectedTech = tempTechSelection;
      console.log(
        "✅ Assigned technicians:",
        tempTechSelection,
        "to machine",
        machines[currentMachineIndex].machineId
      );
    }
    setTechDialogOpen(false);
  };

  const fmtDateTime = (v?: string | Date | null) => {
    if (!v) return "-";
    const d = v instanceof Date ? v : new Date(v);
    return Number.isNaN(+d) ? "-" : d.toLocaleString();
  };

  const machineHasTech = (
    m: MachineReqList & { selectedTech?: string[] }
  ) => Boolean(m.selectedTech && m.selectedTech.length > 0);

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

      {/* Request Info */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm border-b pb-3">
        <div>
          <span className="font-medium text-gray-700">ผู้แจ้ง:</span>{" "}
          <span className="text-gray-800">{request.requestedBy}</span>
        </div>
        <div>
          <span className="font-medium text-gray-700">ผู้รับผิดชอบ:</span>{" "}
          <span className="text-gray-800">{request.requestTo}</span>
        </div>
      </div>

      {/* Tasks / Machines */}
      {((status === RepairRequestStatus.IN_PROGRESS ||
        status === RepairRequestStatus.CLOSED) &&
      role !== "MT") ? (
        <div>
          <h2 className="font-semibold text-gray-800 mb-2">งานย่อย (Tasks)</h2>
          {(!tasks || tasks.length === 0) ? (
            <p className="text-gray-500 text-sm italic">
              ยังไม่มีงานย่อยในคำขอนี้
            </p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.taskNo}
                  className="flex justify-between items-center border rounded-lg p-3 hover:bg-gray-50"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-medium text-gray-800">
                        งานย่อย #{task.taskNo}
                      </p>
                      <div className="ml-4">
                        <StatusBadge type="task" status={task.taskStatus} />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      เครื่องจักร: {task.machine?.machineName}
                    </p>
                    <p className="text-sm text-gray-600">
                      ผู้รับผิดชอบ: {task.technicianId}
                    </p>
                    <p className="text-sm text-gray-600">
                      หมายเหตุ: {task.remark}
                    </p>
                  </div>

                  {role === "MM" && task.taskStatus === RepairTaskStatus.DONE && (
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedTasks.includes(task.taskNo)}
                        onChange={() => toggleTask(task.taskNo)}
                        className="w-4 h-4"
                      />
                      <span>เสร็จสิ้น</span>
                    </label>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Machines */}
          {machines.length === 0 ? (
            <div className="text-gray-500 text-sm italic">
              ไม่มีเครื่องจักรในคำขอนี้
            </div>
          ) : (
            machines.map((m, index) => (
              <div key={`${m.machineId}-${index}`} className="border-b pb-3 mt-2">
                <p className="font-medium text-gray-700">
                  เครื่องจักร: {m.machineName}
                </p>
                <p className="text-sm">{m.description ?? "-"}</p>
                <p className="text-sm text-gray-500">
                  Deadline: {fmtDateTime((m as any).expectedDate)}
                </p>

                {/* Technician Assignment */}
                <div className="flex gap-2 mt-2 flex-wrap">
                  {status === RepairRequestStatus.ACCEPTED && role === "MM" && (
                    <Button
                      className="bg-indigo-400 hover:bg-indigo-500 text-white"
                      onClick={() => openTechDialog(index)}
                    >
                      เลือกช่างซ่อม
                    </Button>
                  )}
                </div>

                {/* Selected Technicians */}
                {Array.isArray(m.selectedTech) && m.selectedTech.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {m.selectedTech.map((techId) => {
                      const tech = technicians.find(
                        (t) => String(t.userId) === String(techId)
                      );
                      return (
                        <span
                          key={techId}
                          className="block px-2 py-1 bg-gray-100 text-gray-700 rounded"
                        >
                          ช่างซ่อมบำรุง: ({techId}) - {tech?.name ?? "ไม่ทราบชื่อ"}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      {/* Flow Buttons */}
      {status === RepairRequestStatus.NEW && role === "MM" && (
        <Button
          className="bg-blue-500 text-white"
          onClick={() =>
            handleAction(
              "accept-request",
              RepairRequestStatus.ACCEPTED,
              "รับเรื่องแจ้งซ่อมเรียบร้อยแล้ว"
            )
          }
          disabled={loading}
        >
          {loading ? "กำลังรับเรื่อง..." : "รับเรื่องแจ้งซ่อม"}
        </Button>
      )}

      {status === RepairRequestStatus.ACCEPTED &&
        role === "MM" &&
        machines.every((m) => machineHasTech(m)) && (
          <div className="pt-4">
            <Button
              className="bg-indigo-500 hover:bg-indigo-600 text-white"
              onClick={async () => {
                const items = machines.flatMap((m) =>
                  (m.selectedTech ?? []).map((techId) => ({
                    userId: String(techId),
                    description: m.description ?? "",
                    startTime: new Date().toISOString(),
                    machineId: m.machineId,
                    expectedDate: m.expectedDate
                      ? new Date(m.expectedDate).toISOString()
                      : null,
                  }))
                );

                await handleAction(
                  "dispatch",
                  RepairRequestStatus.IN_PROGRESS,
                  "แจกจ่ายงานสำเร็จ",
                  { items }
                );
                window.location.reload();
              }}
              disabled={loading}
            >
              {loading ? "กำลังแจกจ่าย..." : "แจกจ่ายงานย่อย"}
            </Button>
          </div>
        )}

      {status === RepairRequestStatus.IN_PROGRESS && role === "MM" && (
        <Button
          className="bg-yellow-500 text-white"
          onClick={() => {
            const completed = selectedTasks;
            const notCompleted =
              tasks
                ?.filter((t) => !selectedTasks.includes(t.taskNo))
                .map((t) => t.taskNo) ?? [];
            handleAction(
              "complete",
              RepairRequestStatus.CLOSED,
              "ส่งผลการซ่อมเรียบร้อยแล้ว",
              { completed, notCompleted }
            );
          }}
          disabled={loading}
        >
          {loading ? "กำลังส่งผล..." : "ส่งผลการซ่อมทั้งหมด"}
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
            <label
              key={t.userId}
              className="flex items-center gap-2 cursor-pointer"
            >
              <input
                type="checkbox"
                value={t.userId}
                checked={tempTechSelection.includes(String(t.userId))}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setTempTechSelection((prev) =>
                    checked
                      ? [...prev, String(t.userId)]
                      : prev.filter((id) => id !== String(t.userId))
                  );
                }}
                className="cursor-pointer"
              />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
