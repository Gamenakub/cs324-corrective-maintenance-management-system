'use client';

import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';

const machineTypes = [
  { id: 't1', name: 'ประเภท A' },
  { id: 't2', name: 'ประเภท B' },
  { id: 't3', name: 'ประเภท C' },
];

export default function CreateMachinePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async () => {
    if (!form.serialNo || !form.name || !form.description || !form.machineType) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        serialNo: form.serialNo.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        machineType: form.machineType,
        createdBy: user?.id,
      };

      const res = await fetch(`${process.env.API_URL}/machines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert('สร้างเครื่องจักรล้มเหลว');
        return;
      }

      const data = await res.json();
      alert(`สร้างเครื่องจักรสำเร็จ: ${data.name}`);
      setForm({ serialNo: '', name: '', description: '', machineType: '' });
    } catch (err) {
      console.error(err);
      alert('มีปัญหาเครือข่าย');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">หัวหน้าฝ่ายผลิต
          <span className="pt-1 ml-2 text-4xl font-normal">/ สร้างเครื่องจักร</span>
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Serial No</label>
            <input
              type="text"
              value={form.serialNo}
              onChange={(e) => handleChange('serialNo', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">ชื่อเครื่องจักร</label>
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
            <label className="block text-sm font-medium mb-1">ประเภทเครื่องจักร</label>
            <select
              value={form.machineType}
              onChange={(e) => handleChange('machineType', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="">-- เลือกประเภท --</option>
              {machineTypes.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
              type="button"
            >
              บันทึกเครื่องจักร
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
