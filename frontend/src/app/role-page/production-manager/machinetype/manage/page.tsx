'use client';

import { useState } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import MachineTypeForm from '@/app/components/forms/machine-type-manage';
import { useCreateMachineType } from '@/app/hooks/machine-types/useCreateMachineType';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';

export default function CreateMachineTypePage() {
  const { createMachineType, loading } = useCreateMachineType();
  const { availableParts, loadingParts, error: partsError } = useSparePartList();

  const [form, setForm] = useState({
    nameType: '',
    description: '',
    parts: [] as number[],
  });

  const handleChange = (field: string, value: string | number[] | number) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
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

      const result = await createMachineType(payload);
      alert(`สร้างประเภทเครื่องจักรสำเร็จ: ${result.machineType}`);
      setForm({ nameType: '', description: '', parts: [] });
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการสร้างประเภทเครื่องจักร');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-4xl mx-auto py-6 px-4">
        {loadingParts ? (
          <div className="p-6 text-gray-600 text-center bg-white rounded border">
            กำลังโหลดรายการอะไหล่...
          </div>
        ) : partsError ? (
          <div className="p-6 text-red-600 text-center bg-red-50 rounded border">
            เกิดข้อผิดพลาดในการโหลดอะไหล่: {partsError}
          </div>
        ) : availableParts.length === 0 ? (
          <div className="p-6 text-gray-500 text-center bg-white rounded border">
            ไม่มีอะไหล่ให้เลือก กรุณาเพิ่มอะไหล่ก่อนสร้างประเภทเครื่องจักร
          </div>
        ) : (
          <MachineTypeForm
            machineType={null}
            availableParts={availableParts}
            loadingParts={loadingParts}
            partsError={partsError}
            form={form}
            onChange={handleChange}
            onSubmit={handleSubmit}
            submitting={loading}
          />
        )}
      </div>
    </div>
  );
}
