"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "./button";
import { RequestActions } from "./request-action";
import { PurchaseActions } from "./purchase-action";
import { requestStatusMap, purchaseStatusMap } from "../../utils/status";
import { StatusBadge } from "./status-badge";

type Part = { id: string; name: string; qty: number };
type Role = "production manager" | "maintenance manager" | "storage";

type PartItemProps = {
  id: number;
  requestedBy: string;
  status: number; // ใช้ int status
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

  const handleOpenPDF = () => {
    const baseUrl =
      mode === "request" ? "/form/requisition-form" : "/form/purchase-order";
    window.open(`${baseUrl}`, "_blank");
  };

  // เลือก statusMap ตาม mode
  const statusMap = mode === "request" ? requestStatusMap : purchaseStatusMap;
  const statusInfo = statusMap[status] || {
    label: "Unknown",
    color: "bg-gray-200 text-gray-600",
  };

  return (
    <div
      className={`border rounded-lg p-4 mb-4 shadow-sm min-h-64 bg-white flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Header */}
        <div className="flex justify-between items-center border-b pb-2 mb-2">
          <h2 className="text-lg font-bold">
            {mode === "request" ? `REQ-${id}` : `PUR-${id}`}
          </h2>
          <StatusBadge type={mode} status={status} />
        </div>

        <p className="text-sm text-gray-600">Requested By: {requestedBy}</p>
        <p className="text-sm text-gray-600">
          Date: {new Date(requestedDate).toLocaleString()}
        </p>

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
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex justify-end gap-2">
        {mode === "request" && (
          <RequestActions status={status} role={role} setStatus={setStatus} />
        )}

        {mode === "purchase" && (
          <PurchaseActions status={status} role={role} setStatus={setStatus} />
        )}

        {/* PDF ปริ้นเอกสารได้ทุกโหมดเมื่อ Approved */}
        {status === 1 || status === 2 /* Approved ในแต่ละ flow */ ? (
          <Button
            onClick={handleOpenPDF}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1"
          >
            <Printer size={16} /> PDF
          </Button>
        ) : null}
      </div>
    </div>
  );
}
