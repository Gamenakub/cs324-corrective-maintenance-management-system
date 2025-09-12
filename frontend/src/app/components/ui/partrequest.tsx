"use client";

import { useState } from "react";
import { Dialog } from "../ui/dialog"; // ใช้ Dialog component ของคุณ
import { Button } from "../ui/button";

type Part = {
  id: string;
  name: string;
  qty: number;
};

type PartItemProps = {
  id: number;
  requestedBy: string;
  status: "New" | "Approved" | "Rejected" | "Waiting for Approval" | "Done";
  requestedDate: string;
  parts: Part[];
  mode: "request" | "purchase";
};

export function PartItem({
  id,
  requestedBy,
  status: initialStatus,
  requestedDate,
  parts,
  mode,
}: PartItemProps) {
  const [status, setStatus] = useState(initialStatus);
  const [rejectReason, setRejectReason] = useState<string>("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

  const labelPrefix = mode === "request" ? "REQ" : "PUR";
  const labelBg =
    status === "Approved"
      ? "bg-green-100 text-green-700"
      : status === "Rejected"
      ? "bg-red-100 text-red-700"
      : status === "Waiting for Approval"
      ? "bg-yellow-100 text-yellow-700"
      : status === "New"
      ? "bg-gray-100 text-gray-700"
      : "bg-blue-100 text-blue-700"; // Done หรืออื่น ๆ

  const handleRejectConfirm = () => {
    if (rejectReason.trim() === "") {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }
    setStatus("Rejected");
    setOpenRejectDialog(false);
  };

  return (
    <div className="border rounded-lg p-4 mb-4 shadow-sm bg-white">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-2 mb-2">
        <h2 className="text-lg font-bold">{labelPrefix}-{id}</h2>
        <span className={`px-3 py-1 text-sm rounded ${labelBg}`}>{status}</span>
      </div>

      {/* Request info */}
      <p className="text-sm text-gray-600">Requested By: {requestedBy}</p>
      <p className="text-sm text-gray-600">
        Date: {new Date(requestedDate).toLocaleString()}
      </p>

      {/* Parts list */}
      <div className="mt-3">
        <p className="font-medium text-gray-700">
          {mode === "request" ? "Parts Requested:" : "Parts to Purchase:"}
        </p>
        <ul className="list-disc list-inside text-sm">
          {parts.map((p) => (
            <li key={p.id}>
              {p.name} × {p.qty}
            </li>
          ))}
        </ul>
      </div>

      {/* Action buttons for New status */}
      {status === "New" && (
        <div className="mt-4 flex gap-2">
          <Button
            className="bg-green-500 hover:bg-green-600 text-white"
            onClick={() => setStatus("Approved")}
          >
            อนุมัติ
          </Button>
          <Button
            className="bg-red-500 hover:bg-red-600 text-white"
            onClick={() => setOpenRejectDialog(true)}
          >
            ปฏิเสธ
          </Button>
        </div>
      )}

      {/* Dialog for reject reason */}
      <Dialog
        title="เหตุผลการปฏิเสธ"
        open={openRejectDialog}
        onOpenChange={setOpenRejectDialog}
        footer={
          <div className="flex gap-2">
            <Button
              className="bg-gray-300"
              onClick={() => setOpenRejectDialog(false)}
            >
              ยกเลิก
            </Button>
            <Button
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={handleRejectConfirm}
            >
              ยืนยัน
            </Button>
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
    </div>
  );
}
