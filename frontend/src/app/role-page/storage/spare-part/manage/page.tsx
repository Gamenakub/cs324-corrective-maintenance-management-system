'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import { useAuth } from '@/app/context/AuthContext';
import PartManageForm from '@/app/components/forms/part-manage';
import { useCreateSparePart } from '@/app/hooks/spare-parts/useCreateSparePart';

const units = ['pcs', 'L', 'm'];

export default function CreatePartPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { createSparePart, loading, error } = useCreateSparePart();

  const [form, setForm] = useState({
    partName: '',
    unit: '',
    quantity: '',
    available: '',
  });

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.partName || !form.unit || !form.quantity || !form.available) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        partName: form.partName.trim(),
        unit: form.unit.trim(),
        quantity: parseInt(form.quantity, 10),
        available: parseInt(form.available, 10),
      };

      console.log('📦 Submitting payload:', payload);
      const data = await createSparePart(payload);

      alert(`สร้างอะไหล่สำเร็จ: ${data.partName}`);
      router.push('/role-page/storage');
    } catch (err: any) {
      console.error('❌ Error creating part:', err);
      alert(err.message || 'ไม่สามารถสร้างอะไหล่ได้');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-3xl mx-auto py-6 px-4">
        {error && (
          <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
            {error}
          </div>
        )}

        <PartManageForm
          form={form}
          units={units}
          loading={loading}
          isEdit={false}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
