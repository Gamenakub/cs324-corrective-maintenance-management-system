'use client';

import React, { useRef } from "react";

type Machine = {
  name: string;
  model: string;
};

type Task = {
  name: string;        // ชื่อ task
  technician: string;  // ช่างซ่อมที่ทำ task
  machine: Machine;    // เครื่องจักรที่เกี่ยวข้อง
  details: string;     // รายละเอียดการทำงาน
};

type RepairRequest = {
  id: number;
  tasks: Task[];
};

type RequestDoc = {
  type: "เบิก" | "ซื้อ";
  docNo: string;
  date: string;
};

type MaintenanceReportProps = {
  requester: string;     // ผู้แจ้งซ่อม
  operator: string;      // ผู้ดำเนินการ
  date: string;
  repairRequest?: RepairRequest; 
  requestDocs?: RequestDoc[];
  description?: string;
};

export default function MaintenanceReport(props: MaintenanceReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (reportRef.current) {
      const html2pdf = (await import("html2pdf.js")).default;

      html2pdf()
        .set({
          margin: 10,
          filename: `maintenance-report-${props.date}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(reportRef.current)
        .save();
    }
  };

  const tasks = props.repairRequest?.tasks ?? [];
  const requestDocs = props.requestDocs ?? [];
  const description = props.description ?? "";

  return (
    <div style={{ backgroundColor: "#e5e7eb" }} className="flex justify-center print:block p-4 print:p-0 min-h-screen">
      <div
        ref={reportRef}
        style={{ backgroundColor: "#ffffff", color: "#111827" }}
        className="shadow-lg w-[210mm] min-h-[297mm] p-8 print:p-4 print:shadow-none mx-auto"
      >  
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">รายงานผลการซ่อมเครื่องจักร</h1>
          <p style={{ color: "#374151" }} className="text-sm">บริษัท ตัวอย่าง จำกัด</p>
        </div>

        {/* Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p><span className="font-bold">ผู้แจ้งซ่อม:</span> {props.requester}</p>
            <p><span className="font-bold">ผู้ดำเนินการ:</span> {props.operator}</p>
          </div>
          <div>
            <p><span className="font-bold">วันที่:</span> {props.date}</p>
          </div>
        </div>

        {/* Sub Tasks */}
        <div className="mb-6 overflow-auto">
          <p className="font-bold mb-2">งานย่อย:</p>
          <table style={{ borderColor: "#9ca3af" }} className="w-full border text-sm">
            <thead style={{ backgroundColor: "#f3f4f6" }}>
              <tr>
                <th className="border px-2 py-1">ลำดับ</th>
                <th className="border px-2 py-1">ชื่องาน</th>
                <th className="border px-2 py-1">ช่างผู้ซ่อม</th>
                <th className="border px-2 py-1">เครื่องจักร</th>
                <th className="border px-2 py-1">รายละเอียด</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, idx) => (
                <tr key={idx}>
                  <td className="border px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border px-2 py-1">{task.name}</td>
                  <td className="border px-2 py-1">{task.technician}</td>
                  <td className="border px-2 py-1">{task.machine.name} ({task.machine.model})</td>
                  <td className="border px-2 py-1">{task.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Request Docs */}
        <div className="mb-6 overflow-auto">
          <p className="font-bold mb-2">เอกสารที่เกี่ยวข้อง (ใบขอเบิก/ซื้อ):</p>
          {requestDocs.map((doc, idx) => (
            <table
              key={idx}
              style={{ borderColor: "#9ca3af" }}
              className="w-full border text-sm mb-4"
            >
              <thead style={{ backgroundColor: "#f3f4f6" }}>
                <tr>
                  <th className="border px-2 py-1">ประเภท</th>
                  <th className="border px-2 py-1">เลขที่เอกสาร</th>
                  <th className="border px-2 py-1">วันที่</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-2 py-1 text-center">{doc.type}</td>
                  <td className="border px-2 py-1">{doc.docNo}</td>
                  <td className="border px-2 py-1">{doc.date}</td>
                </tr>
              </tbody>
            </table>
          ))}
        </div>

        {/* Notes */}
        <div className="mb-6">
          <p className="font-bold mb-2">หมายเหตุเพิ่มเติม:</p>
          <p className="text-sm">{description}</p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-20 mt-12">
          <div className="text-center">
            <p>........................................</p>
            <p className="text-sm">หัวหน้าแผนกซ่อมบำรุง</p>
          </div>
          <div className="text-center">
            <p>........................................</p>
            <p className="text-sm">หัวหน้าแผนกผลิต</p>
          </div>
        </div>
      </div>

      {/* Floating Download Button */}
      <div className="fixed top-4 right-4 z-50 print:hidden">
        <button
          style={{ backgroundColor: "#facc15", color: "#000000" }} // Tailwind yellow-400 HEX
          onClick={handleDownload}
          className="px-6 py-2 rounded-lg shadow-lg hover:opacity-90 transition"
        >
          ดาวน์โหลด PDF
        </button>
      </div>
    </div>
  );
}
