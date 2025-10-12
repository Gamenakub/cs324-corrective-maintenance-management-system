"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

type Role = "production manager" | "maintenance manager" | "storage" | "maintenance technician";

type RequestActionsProps = {
  status: SparePartRequestStatus;
  role: Role;
  setStatus: (newStatus: SparePartRequestStatus) => void;
};

export function RequestActions({ status, role, setStatus }: RequestActionsProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

  // ---- Functions ----
  const handleApprove = () => setStatus(SparePartRequestStatus.APPROVED); // Approved
  const handleReject = () => setOpenRejectDialog(true);
  const handleRejectConfirm = () => {
    if (!rejectReason.trim()) {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }
    setStatus(SparePartRequestStatus.REJECTED); // Rejected
    setOpenRejectDialog(false);
  };
  const handleReceiveRequest = () => setStatus(SparePartRequestStatus.IN_PROGRESS); // In Progress
  const handleDispatch = () => setStatus(SparePartRequestStatus.PENDING_RECEIPT); // Pending Receipt
  const handleReceiveParts = () => setStatus(SparePartRequestStatus.DONE); // Done

  return (
    <>
      {/* Maintenance Manager อนุมัติหรือปฏิเสธ */}
      {status === SparePartRequestStatus.NEW && role === "maintenance manager" && (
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
      {status === SparePartRequestStatus.APPROVED && role === "storage" && (
        <Button
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={handleReceiveRequest}
        >
          รับใบขอเบิกอะไหล่
        </Button>
      )}

      {/* Storage ดำเนินการตามใบอะไหล่/จ่ายอะไหล่ */}
      {status === SparePartRequestStatus.IN_PROGRESS && role === "storage" && (
        <Button
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={handleDispatch}
        >
          ดำเนินการ/จ่ายอะไหล่
        </Button>
      )}

      {/* ผู้ขอหรือผู้รับ รับอะไหล่ */}
      {status === SparePartRequestStatus.PENDING_RECEIPT && role === "maintenance technician" &&(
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