'use client';

import React from "react";

export interface SparePartItem {
  partId: number;
  partName: string;
  quantity: number;
}

export interface SparePartRequest {
  sparePartRequestId: number;
  requestDate: Date | string;
  status: string;
  requestedBy: string;
  approvedBy: string | null;
  taskNo: number;
  repairRequestId: number;
  parts?: SparePartItem[];
}

// ✅ Component Props
type RequisitionFormProps = {
  request: SparePartRequest;
};

export default function RequisitionForm({ request }: RequisitionFormProps) {
  const handlePrint = () => window.print();

  return (
    <div className="bg-white shadow-lg w-[210mm] min-h-[297mm] p-8 text-gray-900 print:p-4 print:shadow-none">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">ใบเบิกอะไหล่</h1>
        <p className="text-sm">บริษัท ตัวอย่าง จำกัด</p>
      </div>

      {/* Request Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <p><b>เลขที่ใบเบิก:</b> {request.sparePartRequestId}</p>
          <p><b>เลขที่งานซ่อม:</b> {request.taskNo}</p>
          <p><b>ใบแจ้งซ่อมที่เกี่ยวข้อง:</b> {request.repairRequestId}</p>
          <p><b>ผู้ขอเบิก:</b> {request.requestedBy}</p>
        </div>
        <div>
          <p><b>วันที่ขอเบิก:</b> {new Date(request.requestDate).toLocaleDateString()}</p>
          <p><b>สถานะ:</b> {request.status}</p>
          <p><b>ผู้อนุมัติ:</b> {request.approvedBy || "-"}</p>
        </div>
      </div>

      {/* Parts Table */}
      {request.parts && request.parts.length > 0 ? (
        <div className="mb-6 overflow-auto">
          <p className="font-bold mb-2">รายการอะไหล่ที่ต้องการ:</p>
          <table className="w-full border border-gray-400 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1">ลำดับ</th>
                <th className="border px-2 py-1">ชื่ออะไหล่</th>
                <th className="border px-2 py-1">จำนวน</th>
              </tr>
            </thead>
            <tbody>
              {request.parts.map((part, idx) => (
                <tr key={part.partId}>
                  <td className="border px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border px-2 py-1">{part.partName}</td>
                  <td className="border px-2 py-1 text-center">{part.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-gray-500 mb-6">ไม่พบรายการอะไหล่</p>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-20 mt-12">
        <div className="text-center">
          <p>........................................</p>
          <p className="text-sm">ผู้ขอเบิก</p>
        </div>
        <div className="text-center">
          <p>........................................</p>
          <p className="text-sm">ผู้อนุมัติ</p>
        </div>
      </div>

      {/* Floating Download Button */}
      <div className="fixed top-4 right-4 z-50 print:hidden">
        <button
          onClick={handlePrint}
          className="px-6 py-2 rounded-lg shadow-lg hover:opacity-90 transition"
          style={{ backgroundColor: "#facc15", color: "#000000" }}>
          ดาวน์โหลด PDF
        </button>
      </div>
    </div>
  );
}
