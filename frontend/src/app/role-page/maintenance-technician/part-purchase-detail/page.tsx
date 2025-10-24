"use client";

import React from "react";
import { PartItem } from "../../../components/ui/part-item";
import { PageHeader } from "@/app/components/ui/page-header";
import { useSparePartPurchaseDetail } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseDetail";
import { useParams } from "next/navigation";
export default function PartRequestDetailPage() {
  const { requestPurchaseId } = useParams<{ requestPurchaseId: string }>();
  const { detail, loading,  } = useSparePartPurchaseDetail(requestPurchaseId);
  console.log(detail)
  if (loading) return <div className="p-6">กำลังโหลดข้อมูล...</div>;
  // if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!detail) return <div className="p-6">ไม่พบรายละเอียดคำขอเบิกอะไหล่</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      

      <div className="flex gap-8 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
              <PartItem
                key={pr.sparePartRequestId}
                id={pr.sparePartRequestId}
                requestedBy={`User-${pr.requestedBy}`}
                status={pr.status}
                requestedDate={pr.requestDate.toISOString()}
                parts={parts}
                mode="request"
                role="maintenance technician"
              />
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
               <PartItem
                key={p.purchaseRequestId}
                id={p.purchaseRequestId}
                requestedBy={`User-${p.requestedBy}`}
                status={p.status}
                requestedDate={p.requestDate.toISOString()}
                parts={parts}
                mode="purchase"
                role="maintenance manager"
              />
        </div>
      </div>
    </div>
  );
}
