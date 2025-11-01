'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import MachineTypeForm from '@/app/components/forms/machine-type-manage';
import { useMachineTypeDetail } from '@/app/hooks/machine-types/useMachineTypeDetail';
import { useUpdateMachineType } from '@/app/hooks/machine-types/useUpdateMachineType';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';

export default function EditMachineTypePage() {
  const { machineType } = useParams<{ machineType: string }>();
  const { machineTypeDetail, loading: loadingType, error: typeError } = useMachineTypeDetail(machineType);
  const { availableParts, loadingParts, error: partsError } = useSparePartList();
  const { updateMachineType, loading: updating, error: updateError, success } = useUpdateMachineType();

  const [form, setForm] = useState({
    nameType: '',
    description: '',
    parts: [] as number[],
  });

  useEffect(() => {
    if (machineTypeDetail) {
      setForm({
        nameType: machineTypeDetail.machineType || '',
        description: machineTypeDetail.description || '',
        parts: machineTypeDetail.parts?.map((p: any) => p.partId) || [],
      });
    }
  }, [machineTypeDetail]);

  const handleChange = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!machineType) {
      alert('ไม่พบ machineType ใน URL');
      return;
    }

    // ✅ Validation: check empty strings or missing parts
    if (!form.nameType.trim()) {
      alert('กรุณากรอกชื่อประเภทเครื่องจักร');
      return;
    }

    if (form.parts.length === 0) {
      alert('กรุณาเลือกอะไหล่อย่างน้อย 1 รายการ');
      return;
    }

    try {
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null,
        partIds: form.parts,
      };

      const ok = await updateMachineType(machineTypeDetail!.machineTypeId, payload);
      if (ok) {
        alert(`อัปเดตประเภทเครื่องจักรสำเร็จ: ${payload.machineType}`);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'อัปเดตไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        {/* Loading state */}
        {loadingType && (
          <div className="p-4 bg-white border text-gray-600 rounded">
            กำลังโหลดข้อมูลประเภทเครื่องจักร...
          </div>
        )}

        {/* Error state */}
        {typeError && (
          <div className="p-4 bg-red-50 border text-red-700 rounded">
            เกิดข้อผิดพลาดในการโหลดข้อมูล: {typeError}
          </div>
        )}

        {/* Main form */}
        {!loadingType && !typeError && machineTypeDetail && (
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

            {loadingParts ? (
              <div className="p-4 bg-white border text-gray-600 rounded">
                กำลังโหลดรายการอะไหล่...
              </div>
            ) : partsError ? (
              <div className="p-4 bg-red-50 border text-red-700 rounded">
                เกิดข้อผิดพลาดในการโหลดอะไหล่: {partsError}
              </div>
            ) : availableParts.length === 0 ? (
              <div className="p-6 text-gray-500 text-center bg-white rounded border">
                ไม่มีอะไหล่ให้เลือก กรุณาเพิ่มอะไหล่ก่อนแก้ไขประเภทเครื่องจักร
              </div>
            ) : (
              <MachineTypeForm
                machineType={machineTypeDetail}
                form={form}
                onChange={handleChange}
                onSubmit={handleSubmit}
                submitting={updating}
                availableParts={availableParts}
                loadingParts={loadingParts}
                partsError={partsError}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
