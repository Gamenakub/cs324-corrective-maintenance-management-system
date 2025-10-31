"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { useSparePartRequestAction } from "@/app/hooks/spare-part-requests/useSparePartRequestAction";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { UserRole } from "@/app/enum/user-role.enum";


type RequestActionsProps = {
  sparePartRequestId: number;
  status: SparePartRequestStatus;
  role: UserRole;
  purchaseRequestId?: number;
  setStatus: (newStatus: SparePartRequestStatus) => void;
};

export function RequestActions({
  sparePartRequestId,
  status,
  role,
  purchaseRequestId,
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

  // ✅ Storage mark request as in-progress (อยู่ระหว่างดำเนินการ)
  const handleMarked = async () => {
    try {
      await performSparePartAction(
        "marked-spare-part-request",
        sparePartRequestId
      );
      setStatus(SparePartRequestStatus.IN_PROGRESS);
      alert("เปลี่ยนสถานะคำขอเป็นอยู่ระหว่างดำเนินการแล้ว");
    } catch {}
  };

  // ✅ Storage Dispatch Parts
  const handleDispatch = async () => {
    try {
      await performSparePartAction(
        "operate-spare-part-request",
        sparePartRequestId
      );
    setStatus(SparePartRequestStatus.READY);
    alert("ดำเนินการ/จ่ายอะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  // ✅ Maintenance Technician Receive Parts
  const handleReceiveParts = async () => {
    try {
    await performSparePartAction(
      "receive-spare-part-request",
      sparePartRequestId
    );
    setStatus(SparePartRequestStatus.DONE);
    alert("รับอะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  // ---- UI ----
  return (
    <>
      {/* MM อนุมัติหรือปฏิเสธ */}
      {status === SparePartRequestStatus.NEW &&
        role === UserRole.MaintenanceManager &&
        !purchaseRequestId && (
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


      {/* ST ดำเนินการตามใบอะไหล่/จ่ายอะไหล่ */}
      {status === SparePartRequestStatus.APPROVED && role === UserRole.Storage && !purchaseRequestId &&(
        <Button
          disabled={loading}
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={handleMarked}
        >
          รับใบขอเบิก
        </Button>
      )}

      {status === SparePartRequestStatus.IN_PROGRESS && role === UserRole.Storage &&(
        <Button
          disabled={loading}
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={handleDispatch}
        >
          ดำเนินการ
        </Button>
      )}

      {/* ผู้ขอหรือผู้รับ รับอะไหล่ */}
      {status === SparePartRequestStatus.READY && role === UserRole.MaintenanceTech && (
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
