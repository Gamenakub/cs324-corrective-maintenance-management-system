'use client';

import React from "react";

type Part = { name: string; qty: number; };

type PurchaseOrderProps = {
  purchaser: string;       // เปลี่ยนจาก requester → purchaser
  department: string;
  date: string;
  deadline: string;
  machine: string;
  model: string;
  parts: Part[];
  description: string;
};

export default function PurchaseOrder(props: PurchaseOrderProps) {
  return (
    <div className="bg-white shadow-lg w-[210mm] min-h-[297mm] p-8 text-gray-900 print:p-4 print:shadow-none">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">ใบจัดซื้ออะไหล่</h1>
        <p className="text-sm">บริษัท ตัวอย่าง จำกัด</p>
      </div>

      {/* Info */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p><span className="font-bold">ผู้จัดซื้อ:</span> {props.purchaser}</p>
          <p><span className="font-bold">แผนก:</span> {props.department}</p>
        </div>
        <div>
          <p><span className="font-bold">วันที่:</span> {props.date}</p>
          <p><span className="font-bold">กำหนดส่ง:</span> {props.deadline}</p>
        </div>
      </div>

      {/* Machine */}
      <div className="mb-6">
        <p className="font-bold mb-2">รายละเอียดเครื่องจักร:</p>
        <p>Machine: {props.machine}</p>
        <p>Model: {props.model}</p>
      </div>

      {/* Parts Table */}
      <div className="mb-6 overflow-auto">
        <p className="font-bold mb-2">รายการอะไหล่ที่ต้องการจัดซื้อ:</p>
        <table className="w-full border border-gray-400 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">ลำดับ</th>
              <th className="border px-2 py-1">ชื่ออะไหล่</th>
              <th className="border px-2 py-1">จำนวน</th>
            </tr>
          </thead>
          <tbody>
            {props.parts.map((part, idx) => (
              <tr key={idx}>
                <td className="border px-2 py-1 text-center">{idx + 1}</td>
                <td className="border px-2 py-1">{part.name}</td>
                <td className="border px-2 py-1 text-center">{part.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Description */}
      <div className="mb-6">
        <p className="font-bold mb-2">รายละเอียดคำขอจัดซื้อ:</p>
        <p className="text-sm">{props.description}</p>
      </div>

      {/* Signatures */}
      <div className="grid grid-cols-2 gap-20 mt-12">
        <div className="text-center">
          <p>........................................</p>
          <p className="text-sm">ผู้จัดซื้อ</p>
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
          พิมพ์ใบจัดซื้อ
        </button>
      </div>
    </div>
  );
}
