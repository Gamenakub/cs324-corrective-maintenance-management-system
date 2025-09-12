"use client";

import { useState } from "react";
import { Dialog } from "../ui/dialog";
import { Button } from "../ui/button";

type Part = {
  id: string;
  name: string;
  qty: number;
};

type Role = "production manager" | "maintenance manager" | "storage staff";

type PartItemProps = {
  id: number;
  requestedBy: string;
  status: "New" | "Approved" | "Rejected" | "Waiting for Approval" | "Done";
  requestedDate: string;
  parts: Part[];
  mode: "request" | "purchase";
  role: "maintenance manager" | "production manager" | "storage staff";
};

export function PartItem({
  id,
  requestedBy,
  status: initialStatus,
  requestedDate,
  parts,
  mode,
  role,
}: PartItemProps) {
  const [status, setStatus] = useState(initialStatus);
  const [rejectReason, setRejectReason] = useState<string>("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [purchaseComment, setPurchaseComment] = useState("");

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

  const handleSendToManager = () => {
    if (purchaseComment.trim() === "") {
      alert("กรุณากรอกความเห็นก่อนส่ง");
      return;
    }
    setStatus("Waiting for Approval");
  };

  return (
    <div className="border rounded-lg p-4 mb-4 shadow-sm bg-white">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-2 mb-2">
        <h2 className="text-lg font-bold">
          {labelPrefix}-{id}
        </h2>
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

      {/* Actions */}
      {/* Maintenance manager: อนุมัติ/ปฏิเสธ request ใหม่ */}
      {mode === "request" && status === "New" && role === "maintenance manager" && (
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

      {/* Production manager: กรอกความเห็นแล้วส่งให้หัวหน้าแผนกซ่อมบำรุง */}
      {mode === "purchase" && status === "New" && role === "production manager" && (
        <div className="mt-4">
          <textarea
            className="w-full border rounded p-2 mb-2"
            rows={3}
            placeholder="กรอกความเห็น..."
            value={purchaseComment}
            onChange={(e) => setPurchaseComment(e.target.value)}
          />
          <Button
            className="bg-blue-500 hover:bg-blue-600 text-white"
            onClick={handleSendToManager}
          >
            ส่งไปให้หัวหน้าแผนกซ่อมบำรุง
          </Button>
        </div>
      )}

      {/* Maintenance manager: อนุมัติ/ปฏิเสธ purchase ที่รออนุมัติ */}
      {mode === "purchase" &&
        status === "Waiting for Approval" &&
        role === "maintenance manager" && (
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
