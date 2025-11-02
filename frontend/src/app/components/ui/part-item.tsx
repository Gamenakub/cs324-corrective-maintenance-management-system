"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "./button";
import { RequestActions } from "./request-action";
import { PurchaseActions } from "./purchase-action";
import {
  sparePartRequestStatusMap,
  sparePartPurchaseStatusMap,
} from "../../utils/status-map";
import { StatusBadge } from "./status-badge";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { UserRole } from "@/app/enum/user-role.enum";
import { useRouter } from "next/navigation"; // ✅ correct import

type Part = { id: number; name: string; qty: number };

type PartItemProps = {
  id: number;
  requestedBy: string;
  requestedDate: string;
  parts: Part[];
  role: UserRole;
  className?: string;
  purchaseRequestId?: number;
  remark?: string;
  rejectedReason?: string;
} & (
  | { mode: "request"; status: SparePartRequestStatus | string }
  | { mode: "purchase"; status: SparePartPurchaseStatus | string }
);

export function PartItem(props: PartItemProps) {
  const {
    id,
    requestedBy,
    requestedDate,
    parts,
    mode,
    role,
    className,
    purchaseRequestId,
    remark,
    rejectedReason
  } = props;

  const router = useRouter(); // ✅ top-level hook
  const [status, setStatus] = useState(props.status);

  // ✅ Role mapping for URL
  const rolePathMap: Record<UserRole, string> = {
    [UserRole.MaintenanceTech]: "maintenance-technician",
    [UserRole.MaintenanceManager]: "maintenance-manager",
    [UserRole.ProductionManager]: "production-manager",
    [UserRole.Storage]: "storage",
  };

  // ✅ Correct handleOpenPDF using router.push
  const handleOpenPDF = (
    mode: "request" | "purchase",
    role: UserRole,
    id: number | string
  ) => {
    const rolePath = rolePathMap[role];
    if (!rolePath) {
      console.error("Invalid role for handleOpenPDF:", role);
      return;
    }

    const basePath =
      mode === "request"
        ? "spare-part-request/detail/requisition-form"
        : "spare-part-purchase/detail/purchase-order";

    const url = `/role-page/${rolePath}/${basePath}/${id}`;
    router.push(url);
  };

  const canPrintPDF =
    (mode === "request" && status !== SparePartRequestStatus.NEW && status !== SparePartRequestStatus.REJECTED && role != "PM") ||
    (mode === "purchase" && status !== SparePartPurchaseStatus.NEW && status !== SparePartPurchaseStatus.REJECTED);

  const normalizeStatus = <T extends Record<string, any>>(
    status: string,
    enumType: T
  ): T[keyof T] => {
    if (!status) return Object.values(enumType)[0];
    const key = status.toUpperCase().replace(/\s+/g, "_");
    return enumType[key as keyof typeof enumType];
  };

  return (
    <div className={`border rounded-lg p-5 mb-5 shadow-sm bg-white ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-3 mb-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {mode === "request" ? `คำขอเบิก REQ-${id}` : `คำขอซื้อ PUR-${id}`}
          </h2>
          <p className="text-sm text-gray-600">
            ร้องขอโดย: <span className="font-medium">{requestedBy}</span>
          </p>
          <p className="text-sm text-gray-600">
            วันที่: {new Date(requestedDate).toLocaleString()}
          </p>
        </div>
        <StatusBadge
          type={mode}
          status={normalizeStatus(
            status,
            mode === "request"
              ? SparePartRequestStatus
              : SparePartPurchaseStatus
          )}
        />
      </div>

      {/* Parts Table */}
      <div>
        <h3 className="font-semibold text-gray-700 mb-2">
          {mode === "request" ? "อะไหล่ที่ขอเบิก" : "อะไหล่ที่ขอซื้อ"}
        </h3>
        {parts.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            ไม่มีรายการอะไหล่ในคำขอนี้
          </p>
        ) : (
          <div className="overflow-x-auto rounded-md border border-gray-200">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-2 font-medium text-gray-700 w-16">#</th>
                  <th className="px-4 py-2 font-medium text-gray-700">
                    ชื่ออะไหล่
                  </th>
                  <th className="px-4 py-2 font-medium text-gray-700 text-center">
                    จำนวน
                  </th>
                </tr>
              </thead>
              <tbody>
                {parts.map((p, index) => (
                  <tr
                    key={p.id}
                    className="hover:bg-gray-50 transition-colors border-b last:border-0"
                  >
                    <td className="px-4 py-2 text-gray-600">{index + 1}</td>
                    <td className="px-4 py-2 text-gray-800">{p.name}</td>
                    <td className="px-4 py-2 text-center font-medium text-gray-700">
                      {p.qty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Remark */}
        {remark && (
          <div className="mt-3 p-3 bg-gray-50 border rounded">
            <h4 className="font-medium text-gray-700 mb-1">หมายเหตุ:</h4>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">{remark}</p>
          </div>
        )}

        {/* Rejected Reason */}
        {(status === SparePartPurchaseStatus.REJECTED || status === SparePartRequestStatus.REJECTED) && rejectedReason && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded">
            <h4 className="font-medium text-red-700 mb-1">เหตุผลที่ถูกปฏิเสธ:</h4>
            <p className="text-sm text-red-600 whitespace-pre-wrap">
              {rejectedReason}
            </p>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex justify-end flex-wrap gap-2 border-t pt-3">
        {mode === "request" && (
          <RequestActions
            sparePartRequestId={id}
            status={status as SparePartRequestStatus}
            role={role}
            purchaseRequestId={purchaseRequestId}
            setStatus={setStatus as React.Dispatch<
              React.SetStateAction<SparePartRequestStatus>
            >}
          />
        )}

        {mode === "purchase" && (
          <PurchaseActions
            purchaseRequestId={id}
            status={status as SparePartPurchaseStatus}
            role={role}
            setStatus={setStatus as React.Dispatch<
              React.SetStateAction<SparePartPurchaseStatus>
            >}
          />
        )}

        {canPrintPDF && (
          <Button
            onClick={() => handleOpenPDF(mode, role, id)} // ✅ fixed
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center gap-1"
          >
            <Printer size={16} /> PDF
          </Button>
        )}
      </div>
    </div>
  );
}
