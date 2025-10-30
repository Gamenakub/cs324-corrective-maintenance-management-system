'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import PartManageForm from '@/app/components/forms/part-manage';
import { useSparePartDetail } from '@/app/hooks/spare-parts/useSparePartDetail';
import { useUpdateSparePart } from '@/app/hooks/spare-parts/useUpdateSparePart';

const units = ['pcs', 'L', 'm'];

export default function EditPartPage() {
  const router = useRouter();
  const { partId } = useParams<{ partId: string }>();

  const { part, loading: loadingDetail, error: detailError } = useSparePartDetail(partId);
  const { updateSparePart, loading: updating, error: updateError, success } = useUpdateSparePart();

  const [form, setForm] = useState({
    partId: '',
    partName: '',
    unit: '',
    quantity: '',
    available: '',
  });

  // ✅ Preload data when part detail is fetched
  useEffect(() => {
    if (part) {
      setForm({
        partId: part.partId || '',
        partName: part.partName || '',
        unit: part.unit || '',
        quantity: String(part.quantity ?? ''),
        available: String(part.available ?? ''),
      });
    }
  }, [part]);

  // ✅ Handle form input changes
  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // ✅ Handle update submission
  const handleSubmit = async () => {
    if (!partId) {
      alert('ไม่พบรหัสอะไหล่ใน URL');
      return;
    }

    try {
      const payload = {
        partName: form.partName.trim(),
        unit: form.unit,
        quantity: parseInt(form.quantity, 10),
        available: parseInt(form.available, 10),
      };

      const ok = await updateSparePart(partId, payload);
      if (ok) {
        alert('บันทึกการแก้ไขสำเร็จ');
        router.push('/role-page/storage');
      }
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการบันทึก');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-3xl mx-auto py-6 px-4">
        {loadingDetail && <div className="p-4 bg-white border">กำลังโหลดข้อมูลอะไหล่...</div>}
        {detailError && <div className="p-4 bg-red-50 border text-red-700">{detailError}</div>}

        {!loadingDetail && !detailError && (
          <>
            {updateError && (
              <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
                {updateError}
              </div>
            )}
            {success && (
              <div className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-green-700">
                บันทึกสำเร็จแล้ว
              </div>
            )}

            <PartManageForm
              form={form}
              units={units}
              loading={updating}
              isEdit={true}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          </>
        )}
      </div>
    </div>
  );
}
