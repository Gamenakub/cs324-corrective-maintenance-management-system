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

  const { machineTypeDetail, loading: loadingType, error: typeError } =
    useMachineTypeDetail(machineType);

  const { availableParts, loadingParts, error: partsError } = useSparePartList();

  const { updateMachineType, loading: updating, error: updateError, success } =
    useUpdateMachineType();

  // ✅ form matches MachineTypeForm expected structure
  const [form, setForm] = useState({
    nameType: '',
    description: '',
    parts: [] as string[],
  });

  // ✅ populate form after fetching details
  useEffect(() => {
    if (machineTypeDetail) {
      setForm({
        nameType: machineTypeDetail.machineType,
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

    try {
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null,
        partIds: form.parts,
      };

      const ok = await updateMachineType(machineType, payload);
      if (ok) alert('อัปเดตประเภทเครื่องจักรสำเร็จ');
    } catch (err: any) {
      alert(err.message || 'อัปเดตไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        {loadingType && (
          <div className="p-4 bg-white border">กำลังโหลดข้อมูลประเภทเครื่องจักร...</div>
        )}

        {typeError && (
          <div className="p-4 bg-red-50 border text-red-700">{typeError}</div>
        )}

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

            <MachineTypeForm
              machineType={machineTypeDetail} // ✅ pass actual detail object, not string
              availableParts={availableParts}
              loadingParts={loadingParts}
              partsError={partsError}
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={updating}
            />
          </>
        )}
      </div>
    </div>
  );
}
