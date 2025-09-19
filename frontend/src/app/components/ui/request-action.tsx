"use client";

import { useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

type Role = "production manager" | "maintenance manager" | "storage";

type RequestActionsProps = {
  status: string;
  role: Role;
  setStatus: (newStatus: string) => void;
};

export function RequestActions({ status, role, setStatus }: RequestActionsProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [openRejectDialog, setOpenRejectDialog] = useState(false);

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
      {/* Maintenance Manager อนุมัติหรือปฏิเสธ */}
      {status === "New" && role === "maintenance manager" && (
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

      {/* Storage รับใบขอเบิกอะไหล่ */}
      {status === "Approved" && role === "storage" && (
        <Button
          className="bg-purple-500 hover:bg-purple-600 text-white"
          onClick={() => setStatus("In Progress")}
        >
          รับใบขอเบิกอะไหล่
        </Button>
      )}

      {/* Storage ดำเนินการตามใบอะไหล่/จ่ายอะไหล่ */}
      {status === "In Progress" && role === "storage" && (
        <Button
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          onClick={() => setStatus("Pending Receipt")}
        >
          ดำเนินการ/จ่ายอะไหล่
        </Button>
      )}

      {/* ผู้ขอหรือผู้รับ รับอะไหล่ */}
      {status === "Pending Receipt" && (
        <Button
          className="bg-green-500 hover:bg-green-600 text-white"
          onClick={() => setStatus("Done")}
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
