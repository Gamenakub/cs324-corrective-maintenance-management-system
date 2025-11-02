"use client";

import React from "react";
import { PartItem } from "../../../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";
import { useSparePartPurchaseDetail } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseDetail";
import { useParams } from "next/navigation";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { UserRole } from "@/app/enum/user-role.enum";
export default function PartRequestDetailPage() {
  const { purchaseRequestId } = useParams<{ purchaseRequestId: string }>();
  const { detail:purchaseDetail, loading: purchaseLoading,  } = useSparePartPurchaseDetail(purchaseRequestId);
  const requestDetail = purchaseDetail?.sparePartRequest

  console.log("Purchase Detail:",purchaseDetail,"RequestDetail:",requestDetail)
  console.log(purchaseDetail?.status.toUpperCase())
  if (purchaseLoading) return <div className="p-6">กำลังโหลดข้อมูล...</div>;
  if (!purchaseDetail) return <div className="p-6">ไม่พบรายละเอียดคำขอซื้ออะไหล่</div>;
  if (!requestDetail) return <div className="p-6">ไม่พบรายละเอียดคำขอเบิกอะไหล่</div>;

  const purchaseParts = purchaseDetail.parts?.map((item: any) => ({
      id: item.partId,
      name: item.partName,
      qty: item.quantity,
    })) ?? [];
  const requestParts = requestDetail.parts?.map((item: any) => ({
      id: item.partId,
      name: item.partName,
      qty: item.quantity,
    })) ?? [];

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      
      <div className="flex gap-8 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">ใบขอเบิกอะไหล่</h2>
              <PartItem
                key={requestDetail.sparePartRequestId}
                id={requestDetail.sparePartRequestId}
                requestedBy={`${requestDetail.requestedBy}`}
                status={requestDetail.status}
                requestedDate={String(requestDetail.requestDate)}
                parts={requestParts}
                mode="request"
                role={UserRole.MaintenanceManager}
                purchaseRequestId={purchaseDetail.purchaseRequestId}
              />
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">ใบขอซื้ออะไหล่</h2>
               <PartItem
                key={purchaseDetail.purchaseRequestId}
                id={purchaseDetail.purchaseRequestId}
                requestedBy={`${purchaseDetail.requestedBy}`}
                status={purchaseDetail.status}
                requestedDate={String(purchaseDetail.requestDate)}
                parts={purchaseParts}
                mode="purchase"
                role={UserRole.MaintenanceManager}
                remark={purchaseDetail.remark}
                rejectedReason={purchaseDetail.rejectedReason}
              />
        </div>
      </div>
    </div>
  );
}