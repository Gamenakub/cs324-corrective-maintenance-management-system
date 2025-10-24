"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { useSparePartRequestAction } from "@/app/hooks/spare-part-requests/useSparePartRequestAction";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

type Role = "PM" | "MM" | "ST" | "MT";

type RequestActionsProps = {
  sparePartRequestId: number;
  status: SparePartRequestStatus;
  role: Role;
  setStatus: (newStatus: SparePartRequestStatus) => void;
};

export function RequestActions({
  sparePartRequestId,
  status,
  role,
  setStatus,
}: RequestActionsProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const { performSparePartAction, loading } = useSparePartRequestAction();

  // ---- Handlers ----

  // ✅ Maintenance Manager Approve
  const handleApprove = async () => {
    try {
      await performSparePartAction(
        "approve-spare-part-request",
        sparePartRequestId
      );
      setStatus(SparePartRequestStatus.APPROVED);
      alert("อนุมัติคำขอเบิกอะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  // ✅ Maintenance Manager Reject
  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }

    try {
      await performSparePartAction("reject-spare-part-request", undefined, {
        sparePartRequestId,
        rejectReason,
      });
      setStatus(SparePartRequestStatus.REJECTED);
      setOpenRejectDialog(false);
      alert("ปฏิเสธคำขอเบิกอะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  // ✅ Storage Receive Request (In Progress)
  const handleReceiveRequest = async () => {
    try {
      await performSparePartAction(
        "receive-spare-part-request",
        sparePartRequestId
      );
      setStatus(SparePartRequestStatus.IN_PROGRESS);
      alert("รับใบขอเบิกอะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  // ✅ Storage Dispatch Parts
  const handleDispatch = () => {
    setStatus(SparePartRequestStatus.PENDING_RECEIPT);
    alert("ดำเนินการ/จ่ายอะไหล่เรียบร้อยแล้ว");
  };

  // ✅ Maintenance Technician Receive Parts
  const handleReceiveParts = () => {
    setStatus(SparePartRequestStatus.DONE);
    alert("รับอะไหล่เรียบร้อยแล้ว");
  };

  // ---- UI ----
  return (
    <>
      {/* MM อนุมัติหรือปฏิเสธ */}
      {status === SparePartRequestStatus.NEW && role === "MM" && (
        <>
          <Button
            disabled={loading}
            className="bg-green-500 hover:bg-green-600 text-white"
            onClick={handleApprove}
          >
            อนุมัติ
          </Button>
          <Button
            disabled={loading}
            className="bg-red-500 hover:bg-red-600 text-white"
            onClick={() => setOpenRejectDialog(true)}
          >
            ปฏิเสธ
          </Button>
        </>
      )}

      {/* ST รับใบขอเบิกอะไหล่ */}
      {status === SparePartRequestStatus.APPROVED && role === "ST" && (
        <Button
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={handleReceiveRequest}
        >
          รับใบขอเบิกอะไหล่
        </Button>
      )}

      {/* ST ดำเนินการตามใบอะไหล่/จ่ายอะไหล่ */}
      {status === SparePartRequestStatus.IN_PROGRESS && role === "ST" && (
        <Button
          disabled={loading}
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={handleDispatch}
        >
          ดำเนินการ/จ่ายอะไหล่
        </Button>
      )}

      {/* ผู้ขอหรือผู้รับ รับอะไหล่ */}
      {status === SparePartRequestStatus.PENDING_RECEIPT && role === "MT" && (
        <Button
          disabled={loading}
          className="bg-green-500 hover:bg-green-600 text-white"
          onClick={handleReceiveParts}
        >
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
            <Button
              className="bg-gray-300"
              onClick={() => setOpenRejectDialog(false)}
            >
              ยกเลิก
            </Button>
            <Button
              disabled={loading}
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
    </>
  );
}
