'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import { useAuth } from '@/app/context/AuthContext';
import PartManageForm from '@/app/components/forms/part-manage';

const units = ['pcs', 'L', 'm'];

export default function CreatePartPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    partId: '',
    partName: '',
    unit: '',
    quantity: '',
    available: '',
  });

  /** ✅ Handle form field changes */
  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  /** ✅ Handle form submission */
  const handleSubmit = async () => {
    if (!form.partName || !form.unit || !form.quantity || !form.available) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        partId: form.partId?.trim() || undefined,
        partName: form.partName.trim(),
        unit: form.unit,
        quantity: parseInt(form.quantity, 10),
        available: parseInt(form.available, 10),
      };

      console.log('📦 Submitting payload:', payload);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(errText || 'สร้างอะไหล่ล้มเหลว');
      }

      const data = await res.json();
      alert(`สร้างอะไหล่สำเร็จ: ${data.partName}`);
      router.push('/role-page/storage');
    } catch (err: any) {
      console.error('❌ Error creating part:', err);
      alert(err.message || 'ไม่สามารถสร้างอะไหล่ได้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-3xl mx-auto py-6 px-4">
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
