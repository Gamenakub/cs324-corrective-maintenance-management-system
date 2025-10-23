'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import { useAuth } from '@/app/context/AuthContext';
import PartManageForm from '../../../../components/forms/part-manage';

const units = ['ชิ้น', 'เส้น', 'เมตร'];

export default function EditPartPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const partId = params.partId as string;

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    partId: partId || '',
    partName: '',
    unit: '',
    quantity: '',
    available: '',
  });

  // ✅ Load part details
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${process.env.API_URL}/spare-part/detail?part_id=${partId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');
        const data = await res.json();

        setForm({
          partId: data.partId,
          partName: data.partName,
          unit: data.unit,
          quantity: String(data.quantity),
          available: String(data.available),
        });
      } catch (err) {
        console.error(err);
        alert('ไม่สามารถโหลดข้อมูลอะไหล่');
      } finally {
        setLoading(false);
      }
    })();
  }, [partId]);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    try {
      const payload = {
        partName: form.partName.trim(),
        unit: form.unit,
        quantity: parseInt(form.quantity, 10),
        available: parseInt(form.available, 10),
      };

      const res = await fetch(`${process.env.API_URL}/spare-part?part_id=${partId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('บันทึกการแก้ไขล้มเหลว');
      const data = await res.json();

      alert(`บันทึกการแก้ไขสำเร็จ: ${data.partName}`);
      router.push('/role-page/storage');
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการแก้ไข');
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
          isEdit={true}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
