'use client';

import React from "react";

type MaintenancePart = {
  name: string;
  issue: string;
  action: string;
  status: string; // เช่น เสร็จแล้ว / รอดำเนินการ
};

type MaintenanceReportProps = {
  technician: string;
  department: string;
  date: string;
  machine: string;
  model: string;
  parts: MaintenancePart[];
  notes: string;
};

export default function MaintenanceReport(props: MaintenanceReportProps) {
  return (
    <div className="bg-white shadow-lg w-[210mm] min-h-[297mm] p-8 text-gray-900 print:p-4 print:shadow-none">
      
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">รายงานผลการซ่อมเครื่องจักร</h1>
        <p className="text-sm">บริษัท ตัวอย่าง จำกัด</p>
      </div>

      {/* Info */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p><span className="font-bold">ช่างผู้ซ่อม:</span> {props.technician}</p>
          <p><span className="font-bold">แผนก:</span> {props.department}</p>
        </div>
        <div>
          <p><span className="font-bold">วันที่:</span> {props.date}</p>
          <p><span className="font-bold">เครื่องจักร:</span> {props.machine}</p>
          <p><span className="font-bold">Model:</span> {props.model}</p>
        </div>
      </div>

      {/* Parts Maintenance Table */}
      <div className="mb-6 overflow-auto">
        <p className="font-bold mb-2">รายการอะไหล่ / งานซ่อม:</p>
        <table className="w-full border border-gray-400 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">ลำดับ</th>
              <th className="border px-2 py-1">ชื่ออะไหล่</th>
              <th className="border px-2 py-1">ปัญหา</th>
              <th className="border px-2 py-1">การซ่อม</th>
              <th className="border px-2 py-1">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {props.parts.map((part, idx) => (
              <tr key={idx}>
                <td className="border px-2 py-1 text-center">{idx + 1}</td>
                <td className="border px-2 py-1">{part.name}</td>
                <td className="border px-2 py-1">{part.issue}</td>
                <td className="border px-2 py-1">{part.action}</td>
                <td className="border px-2 py-1 text-center">{part.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Notes */}
      <div className="mb-6">
        <p className="font-bold mb-2">หมายเหตุเพิ่มเติม:</p>
        <p className="text-sm">{props.notes}</p>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-20 mt-12">
        <div className="text-center">
          <p>........................................</p>
          <p className="text-sm">ช่างผู้ซ่อม</p>
        </div>
        <div className="text-center">
          <p>........................................</p>
          <p className="text-sm">ผู้อนุมัติ</p>
        </div>
      </div>

      {/* Print Button */}
      <div className="mt-8 text-center print:hidden">
        <button
          onClick={() => window.print()}
          className="bg-yellow-400 px-6 py-2 rounded-lg shadow hover:bg-yellow-500"
        >
          พิมพ์รายงาน
        </button>
      </div>
    </div>
  );
}
