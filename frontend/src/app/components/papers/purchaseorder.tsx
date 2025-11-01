'use client';

import React from "react";
import { PurchaseRequest } from "@/app/dto/spare-part-purchase.dto";
import { PurchaseRequestItem } from "@/app/dto/spare-part-purchase.dto";

type PurchaseOrderProps = {
  request: PurchaseRequest;
};

export default function PurchaseOrder({ request }: PurchaseOrderProps) {
  console.log("Rendering PurchaseOrder with request:", request);
  return (
    <div className="bg-white shadow-lg w-[210mm] min-h-[297mm] p-8 text-gray-900 print:p-4 print:shadow-none">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">ใบขอซื้ออะไหล่</h1>
        <p className="text-sm">บริษัท ตัวอย่าง จำกัด</p>
      </div>

      {/* Request Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <p><b>เลขที่ใบจัดซื้อ:</b> {request.purchaseRequestId}</p>
          <p><b>ผู้ขอซื้อ:</b> {request.requestedBy}</p>
          <p><b>เลขที่งานซ่อม:</b> {request.taskNo ?? "-"}</p>
        </div>
        <div>
          <p><b>วันที่ขอจัดซื้อ:</b> {new Date(request.requestDate).toLocaleDateString()}</p>
          <p><b>สถานะ:</b> {request.status}</p>
        </div>
      </div>

      {/* Related Repair Request Info */}
      {request.sparePartRequest && (
        <div className="mb-6 text-sm">
          <p className="font-bold mb-2">ข้อมูลใบขอเบิกที่เกี่ยวข้อง:</p>
          <p><b>รหัสใบขอเบิก:</b> {request.sparePartRequest.sparePartRequestId}</p>
          <p><b>ผู้ขอเบิก:</b> {request.sparePartRequest.requestedBy}</p>
          <p><b>สถานะใบขอเบิก:</b> {request.sparePartRequest.status}</p>
        </div>
      )}

      {/* Parts Table */}
      <div className="mb-6 overflow-auto">
        <p className="font-bold mb-2">รายการอะไหล่ที่ต้องการจัดซื้อ:</p>

        {request.parts && request.parts.length > 0 ? (
          <table className="w-full border border-gray-400 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1 w-10">ลำดับ</th>
                <th className="border px-2 py-1">ชื่ออะไหล่</th>
                <th className="border px-2 py-1 text-center">จำนวน</th>
              </tr>
            </thead>
            <tbody>
              {request.parts?.map((part: PurchaseRequestItem, idx: number) => (
                <tr key={part.partId}>
                  <td className="border px-2 py-1 text-center">{idx + 1}</td>
                  <td className="border px-2 py-1">{part.partName}</td>
                  <td className="border px-2 py-1 text-center">{part.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">ไม่มีรายการอะไหล่ในใบจัดซื้อ</p>
        )}
      </div>

      {/* Remark Section */}
      {request.remark && (
        <div className="mb-6">
          <p className="font-bold mb-2">หมายเหตุ:</p>
          <p className="text-sm whitespace-pre-wrap">{request.remark}</p>
        </div>
      )}

      {/* Rejected Reason (if exists) */}
      {request.rejectedReason && (
        <div className="mb-6 text-red-600">
          <p className="font-bold mb-1">เหตุผลที่ไม่อนุมัติ:</p>
          <p className="text-sm">{request.rejectedReason}</p>
        </div>
      )}

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-20 mt-12">
        <div className="text-center">
          <p>{request.requestedBy}</p>
          <p className="text-sm">ผู้ขอซื้อ</p>
        </div>
        <div className="text-center">
          <p>{request.consideredBy}</p>
          <p className="text-sm">ผู้อนุมัติ</p>
        </div>
      </div>
      {/* Floating Download Button */}
      <div className="fixed top-4 right-4 z-50 print:hidden">
        <button
          onClick={() => window.print()}
          className="px-6 py-2 rounded-lg shadow-lg hover:opacity-90 transition"
          style={{ backgroundColor: "#facc15", color: "#000000" }}>
          ดาวน์โหลด PDF
        </button>
      </div>
    </div>
  );
}
