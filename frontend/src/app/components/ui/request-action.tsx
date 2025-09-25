"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type Role = "production manager" | "maintenance manager" | "storage";

type RequestActionsProps = {
  status: number;
  role: Role;
  setStatus: (newStatus: number) => void;
};

export function RequestActions({ status, role, setStatus }: RequestActionsProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

  // ---- Functions ----
  const handleApprove = () => setStatus(1); // Approved
  const handleReject = () => setOpenRejectDialog(true);
  const handleRejectConfirm = () => {
    if (!rejectReason.trim()) {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }
    setStatus(2); // Rejected
    setOpenRejectDialog(false);
  };
  const handleReceiveRequest = () => setStatus(3); // In Progress
  const handleDispatch = () => setStatus(4); // Pending Receipt
  const handleReceiveParts = () => setStatus(5); // Done

  return (
    <>
      {/* Maintenance Manager อนุมัติหรือปฏิเสธ */}
      {status === 0 && role === "maintenance manager" && (
        <>
          <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={handleApprove}>
            อนุมัติ
          </Button>
          <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={handleReject}>
            ปฏิเสธ
          </Button>
        </>
      )}

      {/* Storage รับใบขอเบิกอะไหล่ */}
      {status === 1 && role === "storage" && (
        <Button
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={handleReceiveRequest}
        >
          รับใบขอเบิกอะไหล่
        </Button>
      )}

      {/* Storage ดำเนินการตามใบอะไหล่/จ่ายอะไหล่ */}
      {status === 3 && role === "storage" && (
        <Button
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={handleDispatch}
        >
          ดำเนินการ/จ่ายอะไหล่
        </Button>
      )}

      {/* ผู้ขอหรือผู้รับ รับอะไหล่ */}
      {status === 4 && (
        <Button className="bg-green-500 hover:bg-green-600 text-white" onClick={handleReceiveParts}>
          รับอะไหล่
        </Button>
      )}

      {/* Dialog ปฏิเสธ */}
      <Dialog
        title="เหตุผลการปฏิเสธ"
        open={openRejectDialog}
        onOpenChange={setOpenRejectDialog}
        footer={
          <div className="flex gap-2">
            <Button className="bg-gray-300" onClick={() => setOpenRejectDialog(false)}>
              ยกเลิก
            </Button>
            <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={handleRejectConfirm}>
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
    </>
  );
}


export const requestStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Approved", color: "bg-green-100 text-green-700" },
  2: { label: "Rejected", color: "bg-red-100 text-red-700" },
  3: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  4: { label: "Pending Receipt", color: "bg-indigo-100 text-indigo-700" },
  5: { label: "Done", color: "bg-purple-100 text-purple-700" },
};