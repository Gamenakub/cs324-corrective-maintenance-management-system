'use client';

import { useParams } from "next/navigation";
import RequisitionForm from "@/app/components/papers/requisitionform";
import { useSparePartRequestDetail } from "@/app/hooks/spare-part-requests/useSparePartRequestDetail";
import { PageHeader } from "@/app/components/ui/page-header";

export default function RequisitionFormPage() {
  const { sparePartRequestId } = useParams<{ sparePartRequestId: string }>();
  const { detail: sparePartRequest, loading } = useSparePartRequestDetail(sparePartRequestId);
  console.log("Spare Part Request Detail:", sparePartRequest);
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100 text-gray-700">
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  if (!sparePartRequest) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100 text-gray-600">
        ไม่พบข้อมูลใบเบิกอะไหล่
      </div>
    );
  }

  return (
    <div>
      <PageHeader />
      <div className="w-full flex justify-center py-8 bg-gray-100">
        <div className="w-full max-w-4xl">
          <RequisitionForm request={sparePartRequest} />
        </div>
      </div>
    </div>
  );
}
