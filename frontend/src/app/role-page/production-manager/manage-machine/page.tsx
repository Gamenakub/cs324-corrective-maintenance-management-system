'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';

type MachineType = { 
  machineType: string,
  description: string, 
  status: string 
};

export default function CreateMachinePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingTypes(true);
        setTypesError(null);

        const res = await fetch(`${process.env.API_URL}/machine-types`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data = (await res.json()) as { items: MachineType[] };
        if (!alive) return;

        setMachineTypes(data.items);
      } catch (e: any) {
        if (!alive) return;
        setTypesError(e?.message ?? 'โหลดประเภทเครื่องจักรไม่สำเร็จ');
      } finally {
        if (alive) setLoadingTypes(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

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
        const t = await res.text().catch(() => '');
        alert(t || 'สร้างเครื่องจักรล้มเหลว');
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
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายผลิต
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
              disabled={loadingTypes || !!typesError}
            >
              <option value="">
                {loadingTypes ? 'กำลังโหลด...' : typesError ? 'โหลดไม่สำเร็จ' : '-- เลือกประเภท --'}
              </option>
              {!loadingTypes &&
                !typesError &&
                machineTypes.map((t) => (
                  <option key={t.machineType} value={t.machineType}>
                    {t.machineType}
                  </option>
                ))}
            </select>
            {typesError && (
              <p className="text-sm text-red-600 mt-1">{typesError}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
              type="button"
              disabled={loadingTypes || !!typesError}
            >
              บันทึกเครื่องจักร
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
