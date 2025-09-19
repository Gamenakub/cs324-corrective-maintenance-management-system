"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type Role = "production manager" | "maintenance manager" | "storage";

type PurchaseActionsProps = {
  status: string;
  role: Role;
  setStatus: (newStatus: string) => void;
};

export function PurchaseActions({ status, role, setStatus }: PurchaseActionsProps) {
  const [purchaseComment, setPurchaseComment] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

  const handleSendToManager = () => {
    if (!purchaseComment.trim()) {
      alert("กรุณากรอกความเห็นก่อนส่ง");
      return;
    }
    setStatus("Waiting for Approval");
  };

  const handleRejectConfirm = () => {
    if (!rejectReason.trim()) {
      alert("กรุณากรอกเหตุผลการปฏิเสธ");
      return;
    }
    setStatus("Rejected");
    setOpenRejectDialog(false);
  };

  return (
    <>
      {/* Production Manager แสดงความคิดเห็น */}
      {status === "New" && role === "production manager" && (
        <div className="flex-1 flex flex-col">
          <textarea
            className="w-full border rounded p-2 mb-2"
            rows={3}
            placeholder="กรอกความเห็น..."
            value={purchaseComment}
            onChange={(e) => setPurchaseComment(e.target.value)}
          />
          <Button
            className="bg-blue-500 hover:bg-blue-600 text-white self-end"
            onClick={handleSendToManager}
          >
            ส่งไปให้หัวหน้าแผนกซ่อมบำรุง
          </Button>
        </div>
      )}

      {/* Maintenance Manager พิจารณา */}
      {status === "Waiting for Approval" && role === "maintenance manager" && (
        <>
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
        </>
      )}

      {/* Storage รับใบขอเบิกและซื้ออะไหล่ → In Progress */}
      {status === "Approved" && role === "storage" && (
        <Button
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={() => setStatus("In Progress")}
        >
          รับใบขอเบิกและซื้ออะไหล่
        </Button>
      )}

      {/* Storage รับอะไหล่เข้าคลัง → Done */}
      {status === "In Progress" && role === "storage" && (
        <Button
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={() => setStatus("Done")}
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
            <Button className="bg-gray-300" onClick={() => setOpenRejectDialog(false)}>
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
    </>
  );
}
