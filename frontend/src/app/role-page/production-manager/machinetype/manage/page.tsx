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
    parts: [] as number[], // ✅ parts as number[]
  });

  // Generic text field handler
  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.nameType || form.parts.length === 0) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      // ✅ Payload uses numeric partIds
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
      </div>
    </div>
  );
}
