"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { useSparePartPurchaseAction } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseAction";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { UserRole } from "@/app/enum/user-role.enum";

type PurchaseActionsProps = {
  purchaseRequestId: number;
  status: SparePartPurchaseStatus;
  role: UserRole;
  setStatus: (newStatus: SparePartPurchaseStatus) => void;
};

export function PurchaseActions({
  purchaseRequestId,
  status,
  role,
  setStatus,
}: PurchaseActionsProps) {
  const [purchaseComment, setPurchaseComment] = useState("");
  const [rejectedReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

  const { performPurchaseAction, loading } = useSparePartPurchaseAction();

  // --- Event handlers ---

  /** PM → send to MM */
  const handleSendToManager = async () => {
    const comment = purchaseComment.trim();
    if (!comment) {
      alert("กรุณากรอกความเห็นก่อนส่ง");
      return;
    }
    
    performPurchaseAction("comment-purchase-request",purchaseRequestId, {comment})
    setStatus(SparePartPurchaseStatus.WAITING_FOR_APPROVAL);
    alert("ส่งคำขอไปให้หัวหน้าแผนกซ่อมบำรุงเรียบร้อยแล้ว");
  };

  /** MM → approve */
  const handleApprove = async () => {
    try {
      await performPurchaseAction("approve-purchase-request", purchaseRequestId);
      setStatus(SparePartPurchaseStatus.APPROVED);
      alert("อนุมัติคำขอซื้ออะไหล่เรียบร้อยแล้ว");
      window.location.reload();
    } catch {}
  };

  /** MM → reject */
  const handleRejectConfirm = async () => {
    if (!rejectedReason.trim()) {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }
    try {
      await performPurchaseAction("reject-purchase-request", purchaseRequestId, {
        rejectedReason,
      });
      setStatus(SparePartPurchaseStatus.REJECTED);
      setOpenRejectDialog(false);
      alert("ปฏิเสธคำขอซื้ออะไหล่เรียบร้อยแล้ว");
    } catch {}
  };

  /** ST → mark as received (In Progress) */
  const handleReceiveRequest = async () => {
    try {
      await performPurchaseAction("order-purchase-request", purchaseRequestId);
      setStatus(SparePartPurchaseStatus.IN_PROGRESS);
      alert("รับใบขอเบิกและซื้ออะไหล่เรียบร้อยแล้ว");
      window.location.reload();
    } catch {}
  };

  /** ST → mark as done */
  const handleReceiveParts = async () => {
    try {
      await performPurchaseAction("receive-purchase-request", purchaseRequestId);
      setStatus(SparePartPurchaseStatus.DONE);
      alert("รับอะไหล่เข้าคลังเรียบร้อยแล้ว"); 
    } catch {}
  };

  // --- UI rendering ---
  return (
    <>
      {/* PM แสดงความคิดเห็น */}
      {status === SparePartPurchaseStatus.NEW && role === UserRole.ProductionManager && (
        <div className="flex-1 flex flex-col">
          <textarea
            className="w-full border rounded p-2 mb-2"
            rows={3}
            placeholder="กรอกความเห็น..."
            value={purchaseComment}
            onChange={(e) => setPurchaseComment(e.target.value)}
          />
          <Button
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-600 text-white self-end"
            onClick={handleSendToManager}
          >
            ส่งไปให้หัวหน้าแผนกซ่อมบำรุง
          </Button>
        </div>
      )}

      {/* MM พิจารณา */}
      {status === SparePartPurchaseStatus.WAITING_FOR_APPROVAL &&
        role === UserRole.MaintenanceManager && (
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

      {/* ST รับใบขอเบิกและซื้ออะไหล่ → In Progress */}
      {status === SparePartPurchaseStatus.APPROVED && role === UserRole.Storage && (
        <Button
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={handleReceiveRequest}
        >
          รับใบขอเบิกและซื้ออะไหล่
        </Button>
      )}

      {/* ST รับอะไหล่เข้าคลัง → Done */}
      {status === SparePartPurchaseStatus.IN_PROGRESS && role === UserRole.Storage && (
        <Button
          disabled={loading}
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={handleReceiveParts}
        >
          รับอะไหล่เข้าคลัง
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
              className="bg-red-500 hover:bg-red-600 text-white"
              onClick={handleRejectConfirm}
              disabled={loading}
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
          value={rejectedReason}
          onChange={(e) => setRejectReason(e.target.value)}
        />
      </Dialog>
    </>
  );
}
