'use client';

import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';

const units = ['ชิ้น', 'เส้น', 'เมตร'];

export default function CreatePartPage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: '',
    description: '',
    quantityStocked: '',
    unit: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.description || !form.quantityStocked || !form.unit) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        quantityStocked: parseInt(form.quantityStocked),
        unit: form.unit,
        createdBy: user?.id,
      };

      const res = await fetch(`${process.env.API_URL}/parts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert('สร้างอะไหล่ล้มเหลว');
        return;
      }

      const data = await res.json();
      alert(`สร้างอะไหล่สำเร็จ: ${data.name}`);
      setForm({ name: '', description: '', quantityStocked: '', unit: '' });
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
          <span className="pt-1 ml-2 text-4xl font-normal">/ สร้างอะไหล่</span>
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">ชื่ออะไหล่</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">รายละเอียด</label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">จำนวนที่สต็อก</label>
            <input
              type="number"
              min={0}
              value={form.quantityStocked}
              onChange={(e) => handleChange('quantityStocked', e.target.value)}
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
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
              type="button"
            >
              บันทึกอะไหล่
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
