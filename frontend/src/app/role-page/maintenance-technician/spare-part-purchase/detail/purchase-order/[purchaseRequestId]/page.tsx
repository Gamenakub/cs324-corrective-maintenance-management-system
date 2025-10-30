'use client';

import { useParams } from "next/navigation";
import PurchaseOrder from "@/app/components/papers/purchaseorder";
import { useSparePartPurchaseDetail } from "@/app/hooks/spare-part-purchase/useSparePartPurchaseDetail";
import { PageHeader } from "@/app/components/ui/page-header"

export default function PurchaseOrderPage() {
  const { purchaseRequestId } = useParams<{ purchaseRequestId: string }>();
  const { detail: sparePartPurchase, loading } = useSparePartPurchaseDetail(purchaseRequestId);

  if (loading || !sparePartPurchase) {
    return <div className="text-center py-10 text-gray-500">Loading...</div>;
  }

  return (
    <div>
      <PageHeader />
      <div className="min-h-screen bg-gray-200 flex justify-center items-start py-10">
        <div className="w-full max-w-3xl">
          {/* ✅ Pass the full PurchaseRequest object as 'request' */}
          <PurchaseOrder request={sparePartPurchase} />
        </div>
      </div>
    </div>
  );
}
