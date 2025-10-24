"use client";

import React from "react";
import { PartItem } from "../../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";
import { useSparePartPurchaseDetail } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseDetail";
import { useParams } from "next/navigation";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
export default function PartRequestDetailPage() {
  const { purchaseRequestId } = useParams<{ purchaseRequestId: string }>();
  const { detail:purchaseDetail, loading: purchaseLoading,  } = useSparePartPurchaseDetail(purchaseRequestId);
  const requestDetail = purchaseDetail?.sparePartRequest

  console.log("Purchase Detail:",purchaseDetail,"RequestDetail:",requestDetail)
  if (purchaseLoading) return <div className="p-6">กำลังโหลดข้อมูล...</div>;
  if (!purchaseDetail) return <div className="p-6">ไม่พบรายละเอียดคำขอซื้ออะไหล่</div>;
  if (!requestDetail) return <div className="p-6">ไม่พบรายละเอียดคำขอเบิกอะไหล่</div>;

  const purchaseParts = purchaseDetail.parts?.map((item: any) => ({
      id: item.partId,
      name: `Part-${item.partId}`,
      qty: item.quantity,
    })) ?? [];
  const requestParts = requestDetail.items?.map((item: any) => ({
      id: item.partId,
      name: `Part-${item.partId}`,
      qty: item.quantity,
    })) ?? [];

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      
      <div className="flex gap-8 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
              <PartItem
                key={requestDetail.sparePartRequestId}
                id={requestDetail.sparePartRequestId}
                requestedBy={`User-${requestDetail.requestedBy}`}
                status={
                  (SparePartRequestStatus[requestDetail.status.toUpperCase() as keyof typeof SparePartRequestStatus]) ||
                  SparePartRequestStatus.NEW
                }
                requestedDate={requestDetail.requestDate.toISOString()}
                parts={requestParts}
                mode="request"
                role="maintenance technician"
              />
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
               <PartItem
                key={purchaseDetail.purchaseRequestId}
                id={purchaseDetail.purchaseRequestId}
                requestedBy={`User-${purchaseDetail.requestedBy}`}
                status={
                  (SparePartPurchaseStatus[purchaseDetail.status.toUpperCase() as keyof typeof SparePartPurchaseStatus]) ||
                  SparePartPurchaseStatus.NEW
                }
                requestedDate={purchaseDetail.requestDate.toISOString()}
                parts={purchaseParts}
                mode="purchase"
                role="maintenance manager"
              />
        </div>
      </div>
    </div>
  );
}
