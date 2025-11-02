'use client';

import React, { useRef } from "react";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";

// ✅ From backend DTOs
export interface RepairRequestMachine {
  machineId: number;
  name: string;
  model?: string;
}

export interface RepairRequest {
  repairRequestId: number;
  requestedBy: number;
  requestTo: number;
  requestDate: Date;
  status: string;
  machine?: RepairRequestMachine[];
}

export type RepairTask = {
  taskNo: number;
  repairRequestId: number;
  technicianId: string;
  taskStatus: RepairTaskStatus;
  startTime: string | null;
  endTime: string | null;
  machine: {
    machineId: number;
    serialNo: string;
    description: string | null;
    expectedDate: string | null;
    machineName: string;
  } | null;
};

export type StatusLog = {
  logNo: number;
  taskNo: number;
  status: string;
  datetime: string;
  note?: string | null;
};

// ✅ Props strictly follow backend DTOs (with logs included for tasks)
type MaintenanceReportProps = {
  repairRequest: RepairRequest;
  tasks: (RepairTask & { logs: StatusLog[] })[];
};

export default function MaintenanceReport({ repairRequest, tasks }: MaintenanceReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
  window.print();
};

  return (
    <div
      className="flex justify-center p-4 min-h-screen print:block print:p-0"
      style={{ backgroundColor: "#e5e7eb" }}
    >
      <div
        ref={reportRef}
        className="shadow-lg w-[210mm] min-h-[297mm] p-8 print:p-4 print:shadow-none mx-auto"
        style={{ backgroundColor: "#ffffff", color: "#111827" }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">รายงานผลการซ่อมเครื่องจักร</h1>
          <p className="text-sm text-gray-600">บริษัท ตัวอย่าง จำกัด</p>
        </div>

        {/* Repair Request Info */}
        <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p><b>รหัสใบแจ้งซ่อม:</b> {repairRequest.repairRequestId}</p>
            <p><b>ผู้แจ้ง:</b> {repairRequest.requestedBy}</p>
            <p><b>ผู้รับผิดชอบ:</b> {repairRequest.requestTo}</p>
          </div>
          <div>
            <p><b>วันที่แจ้ง:</b> {new Date(repairRequest.requestDate).toLocaleDateString()}</p>
            <p><b>สถานะ:</b> {repairRequest.status}</p>
          </div>
        </div>

        {/* Task List with Logs */}
        <div className="mb-6">
          <p className="font-bold mb-2">รายละเอียดงานซ่อม:</p>

          {tasks.length === 0 ? (
            <p className="text-gray-500 text-sm">ไม่พบข้อมูลงานซ่อม</p>
          ) : (
            tasks.map((task, idx) => (
              <div key={task.taskNo} className="border border-gray-300 rounded-md mb-4 p-4">
                <h3 className="font-bold text-base mb-2">
                  {idx + 1}. งานเลขที่ {task.taskNo}
                </h3>
                <p className="text-sm mb-1"><b>ช่างผู้ซ่อม:</b> {task.technicianId}</p>
                <p className="text-sm mb-1"><b>สถานะงาน:</b> {task.taskStatus}</p>
                <p className="text-sm mb-1">
                  <b>เวลาเริ่ม:</b>{" "}
                  {task.startTime
                    ? new Date(task.startTime).toLocaleString("en-US", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      }).replace(",", "")
                    : "-"}
                </p>

                <p className="text-sm mb-3">
                  <b>เวลาสิ้นสุด:</b>{" "}
                  {task.endTime
                    ? new Date(task.endTime).toLocaleString("en-US", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      }).replace(",", "")
                    : "-"}
                </p>

                {task.machine && (
                  <div className="text-sm mb-3">
                    <b>เครื่องจักร:</b> {task.machine.machineName} ({task.machine.serialNo})
                    {task.machine.description && <p>รายละเอียด: {task.machine.description}</p>}
                  </div>
                )}

                {/* Logs */}
                {task.logs && task.logs.length > 0 && (
                  <>
                    <p className="font-bold mt-3 mb-1 text-sm">ประวัติสถานะ:</p>
                    <table className="w-full border text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border px-2 py-1">วันที่/เวลา</th>
                          <th className="border px-2 py-1">สถานะ</th>
                          <th className="border px-2 py-1">หมายเหตุ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {task.logs.map((log) => (
                          <tr key={log.logNo}>
                            <td className="border px-2 py-1 text-center">
                              {new Date(log.datetime).toLocaleString()}
                            </td>
                            <td className="border px-2 py-1">{log.status}</td>
                            <td className="border px-2 py-1">{log.note || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-20 mt-12">
          <div className="text-center">
            <p>{repairRequest.requestTo}</p>
            <p className="text-sm">หัวหน้าแผนกซ่อมบำรุง</p>
          </div>
          <div className="text-center">
            <p>{repairRequest.requestedBy}</p>
            <p className="text-sm">หัวหน้าแผนกผลิต</p>
          </div>
        </div>
      </div>

      {/* Floating Download Button */}
      <div className="fixed top-4 right-4 z-50 print:hidden">
        <button
          onClick={handleDownload}
          className="px-6 py-2 rounded-lg shadow-lg hover:opacity-90 transition"
          style={{ backgroundColor: "#facc15", color: "#000000" }}>
          ดาวน์โหลด PDF
        </button>
      </div>
    </div>
  );
}
