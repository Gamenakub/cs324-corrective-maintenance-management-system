'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/Button';
import { useAuth } from '@/app/context/AuthContext';

const units = ['ชิ้น', 'เส้น', 'เมตร'];

export default function ManagePartPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const partId = searchParams.get('part_id'); // ถ้ามี = แก้ไข, ถ้าไม่มี = สร้างใหม่

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    partName: '',
    unit: '',
    quantity: '',
    available: '',
  });

  // โหลดข้อมูลถ้าเป็นโหมดแก้ไข
  useEffect(() => {
    if (!partId) return;

    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.API_URL}/spare-parts/detail?part_id=${partId}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');
        const data = await res.json();

        setForm({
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

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async () => {
    if (!form.partName || !form.unit || !form.quantity || !form.available) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        partName: form.partName.trim(),
        unit: form.unit,
        quantity: parseInt(form.quantity, 10),
        available: parseInt(form.available, 10),
      };

      const url = partId
        ? `${process.env.API_URL}/spare-parts?part_id=${partId}`
        : `${process.env.API_URL}/spare-parts`;

      const method = partId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert(partId ? 'อัปเดตข้อมูลล้มเหลว' : 'สร้างอะไหล่ล้มเหลว');
        return;
      }

      const data = await res.json();
      alert(partId ? `แก้ไขสำเร็จ: ${data.partName}` : `สร้างอะไหล่สำเร็จ: ${data.partName}`);

      router.push('/role-page/storage'); // กลับไปหน้า dashboard
    } catch (err) {
      console.error(err);
      alert('มีปัญหาเครือข่าย');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายคลัง
          <span className="pt-1 ml-2 text-4xl font-normal">
            / {partId ? 'แก้ไขอะไหล่' : 'สร้างอะไหล่'}
          </span>
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
          {loading ? (
            <p className="text-center">กำลังโหลดข้อมูล...</p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">ชื่ออะไหล่</label>
                <input
                  type="text"
                  value={form.partName}
                  onChange={(e) => handleChange('partName', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">จำนวนที่สต็อก</label>
                <input
                  type="number"
                  min={0}
                  value={form.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">จำนวนที่ใช้ได้</label>
                <input
                  type="number"
                  min={0}
                  value={form.available}
                  onChange={(e) => handleChange('available', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">หน่วย</label>
                <select
                  value={form.unit}
                  onChange={(e) => handleChange('unit', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="">-- เลือกหน่วย --</option>
                  {units.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
                  type="button"
                >
                  {partId ? 'บันทึกการแก้ไข' : 'สร้างอะไหล่'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
