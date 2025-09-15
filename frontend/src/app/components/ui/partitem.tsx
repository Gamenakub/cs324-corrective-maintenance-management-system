'use client';

import { useState } from "react";
import { Dialog } from "./dialog";
import { Button } from "./button";
import { Printer } from "lucide-react";
import dynamic from "next/dynamic";

type Part = { id: string; name: string; qty: number; };
type Role = "production manager" | "maintenance manager" | "storage";

type PartItemProps = {
  id: number;
  requestedBy: string;
  status: "New" | "Approved" | "Rejected" | "Waiting for Approval" | "Done";
  requestedDate: string;
  parts: Part[];
  mode: "request" | "purchase";
  role: Role;
  className?: string;
};

export function PartItem({
  id,
  requestedBy,
  status: initialStatus,
  requestedDate,
  parts,
  mode,
  role,
  className,
}: PartItemProps) {
  const [status, setStatus] = useState(initialStatus);
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [purchaseComment, setPurchaseComment] = useState("");
  const [showPDF, setShowPDF] = useState(false);

  const handleRejectConfirm = () => {
    if (!rejectReason.trim()) { alert("กรุณากรอกเหตุผลการปฏิเสธ"); return; }
    setStatus("Rejected");
    setOpenRejectDialog(false);
  };

  const handleSendToManager = () => {
    if (!purchaseComment.trim()) { alert("กรุณากรอกความเห็นก่อนส่ง"); return; }
    setStatus("Waiting for Approval");
  };

  const handleOpenPDF = () => {
    const baseUrl = mode === "request" 
      ? "/form/requisition-form" 
      : "/form/purchase-order";

  //   // สร้าง dummy query params
  //   // const params = new URLSearchParams({
  //   //   requestId: String(id),
  //   //   machine: "Machine X",
  //   //   description: mode === "request" ? "รายละเอียดคำขอเบิก (dummy)" : "รายละเอียดคำขอจัดซื้อ (dummy)",
  //   //   deadline: "2024-12-31",
  //   // });

    // เปิดแท็บใหม่
    window.open(`${baseUrl}`, "_blank");
  };


  return (
    <>
      <div className={`border rounded-lg p-4 mb-4 shadow-sm min-h-64 bg-white flex flex-col justify-between ${className}`}>
        <div>
          {/* Header */}
          <div className="flex justify-between items-center border-b pb-2 mb-2">
            <h2 className="text-lg font-bold">{mode === "request" ? `REQ-${id}` : `PUR-${id}`}</h2>
            <span className={`px-3 py-1 text-sm rounded ${
              status === "Approved" ? "bg-green-100 text-green-700" :
              status === "Rejected" ? "bg-red-100 text-red-700" :
              status === "Waiting for Approval" ? "bg-yellow-100 text-yellow-700" :
              status === "New" ? "bg-gray-100 text-gray-700" :
              "bg-blue-100 text-blue-700"
            }`}>
              {status}
            </span>
          </div>

          <p className="text-sm text-gray-600">Requested By: {requestedBy}</p>
          <p className="text-sm text-gray-600">Date: {new Date(requestedDate).toLocaleString()}</p>

          <div className="mt-3">
            <p className="font-medium text-gray-700">{mode === "request" ? "Parts Requested:" : "Parts to Purchase:"}</p>
            <ul className="list-disc list-inside text-sm">
              {parts.map((p) => <li key={p.id}>{p.name} × {p.qty}</li>)}
            </ul>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex justify-end gap-2">
          {mode === "request" && status === "New" && role === "maintenance manager" && (
            <>
              <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={() => setStatus("Approved")}>อนุมัติ</Button>
              <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={() => setOpenRejectDialog(true)}>ปฏิเสธ</Button>
            </>
          )}

          {mode === "purchase" && status === "New" && role === "production manager" && (
            <div className="flex-1 flex flex-col">
              <textarea
                className="w-full border rounded p-2 mb-2"
                rows={3}
                placeholder="กรอกความเห็น..."
                value={purchaseComment}
                onChange={(e) => setPurchaseComment(e.target.value)}
              />
              <Button className="bg-blue-500 hover:bg-blue-600 text-white self-end" onClick={handleSendToManager}>
                ส่งไปให้หัวหน้าแผนกซ่อมบำรุง
              </Button>
            </div>
          )}

          {mode === "purchase" && status === "Waiting for Approval" && role === "maintenance manager" && (
            <>
              <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={() => setStatus("Approved")}>อนุมัติ</Button>
              <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={() => setOpenRejectDialog(true)}>ปฏิเสธ</Button>
            </>
          )}

          {/* Show printer icon if Approved */}
          {status === "Approved" && (
            <Button onClick={handleOpenPDF} className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1">
              <Printer size={16} /> PDF
            </Button>
          )}

          {/* Show "จ่ายอะไหล่" button if Approved and role is storage */}
          {status === "Approved" && role === "storage" && (
            <Button
              className="bg-purple-500 hover:bg-purple-600 text-white"
              onClick={() => setStatus("Done")}
            >
              จ่ายอะไหล่
            </Button>
          )}
        </div>
      </div>

      {/* Dialog */}
      <Dialog
        title="เหตุผลการปฏิเสธ"
        open={openRejectDialog}
        onOpenChange={setOpenRejectDialog}
        footer={
          <div className="flex gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenRejectDialog(false)}>ยกเลิก</Button>
            <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={handleRejectConfirm}>ยืนยัน</Button>
          </div>
        }
      >
        <textarea
          className="w-full border rounded p-2"
          rows={4}
          placeholder="กรอกเหตุผลการปฏิเสธ..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Dialog>
    </>
  );
}
