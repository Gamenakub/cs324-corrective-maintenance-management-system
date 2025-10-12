"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "./button";
import { RequestActions } from "./request-action";
import { PurchaseActions } from "./purchase-action";
import { sparePartRequestStatusMap, sparePartPurchaseStatusMap } from "../../utils/status-map";
import { StatusBadge } from "./status-badge";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";

type Part = { id: string; name: string; qty: number };
type Role = "production manager" | "maintenance manager" | "storage" | "maintenance technician";

type PartItemProps =
  | {
      id: number;
      requestedBy: string;
      requestedDate: string;
      parts: Part[];
      mode: "request";
      role: Role;
      status: SparePartRequestStatus;
      className?: string;
    }
  | {
      id: number;
      requestedBy: string;
      requestedDate: string;
      parts: Part[];
      mode: "purchase";
      role: Role;
      status: SparePartPurchaseStatus;
      className?: string;
    };

export function PartItem(props: PartItemProps) {
  const {
    id,
    requestedBy,
    requestedDate,
    parts,
    mode,
    role,
    className,
  } = props;

  const [status, setStatus] = useState(props.status);

  const handleOpenPDF = () => {
    const baseUrl =
      mode === "request" ? "/form/requisition-form" : "/form/purchase-order";
    window.open(baseUrl, "_blank");
  };

  // 🔹 Pick correct status map and narrow types for TypeScript
  const statusInfo =
    mode === "request"
      ? sparePartRequestStatusMap[status as SparePartRequestStatus] || {
          label: "Unknown",
          color: "bg-gray-200 text-gray-600",
        }
      : sparePartPurchaseStatusMap[status as SparePartPurchaseStatus] || {
          label: "Unknown",
          color: "bg-gray-200 text-gray-600",
        };

  // 🔹 Determine if PDF should show
  const canPrintPDF =
    (mode === "request" && status === SparePartRequestStatus.APPROVED) ||
    (mode === "purchase" && status === SparePartPurchaseStatus.APPROVED);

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
          <RequestActions
            status={status as SparePartRequestStatus}
            role={role}
            setStatus={setStatus as React.Dispatch<React.SetStateAction<SparePartRequestStatus>>}
          />
        )}

        {mode === "purchase" && (
          <PurchaseActions
            status={status as SparePartPurchaseStatus}
            role={role}
            setStatus={setStatus as React.Dispatch<React.SetStateAction<SparePartPurchaseStatus>>}
          />
        )}

        {/* PDF button only when Approved */}
        {canPrintPDF && (
          <Button
            onClick={handleOpenPDF}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1"
          >
            <Printer size={16} /> PDF
          </Button>
        )}
      </div>
    </div>
  );
}
