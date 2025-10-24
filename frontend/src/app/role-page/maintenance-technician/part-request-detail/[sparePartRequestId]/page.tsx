"use client";

import React from "react";
import { PageHeader } from "@/app/components/ui/page-header";
import { PartItem } from "@/app/components/ui/part-item";
import { useSparePartRequestDetail } from "@/app/hooks/spare-part-requests/useSparePartRequestDetail";
import { useParams } from "next/navigation";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";

export default function PartRequestDetailPage() {
  const { sparePartRequestId } = useParams<{ sparePartRequestId: string }>();
  const { detail, loading,  } = useSparePartRequestDetail(sparePartRequestId);

  if (loading) return <div className="p-6">กำลังโหลดข้อมูล...</div>;
  // if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!detail) return <div className="p-6">ไม่พบรายละเอียดคำขอเบิกอะไหล่</div>;

  const parts =
    detail.items?.map((item: any) => ({
      id: item.partId,
      name: `Part-${item.partId}`,
      qty: item.quantity,
    })) ?? [];

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto p-4">
        <PartItem
          key={detail.sparePartRequestId}
          id={detail.sparePartRequestId}
          requestedBy={`User-${detail.requestedBy}`}
          status={
            (SparePartRequestStatus[detail.status.toUpperCase() as keyof typeof SparePartRequestStatus]) ||
            SparePartRequestStatus.NEW
          }
          requestedDate={new Date(detail.requestDate).toISOString()}
          parts={parts}
          mode="request"
          role="maintenance technician"
        />
      </div>
    </div>
  );
}
