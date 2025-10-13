'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Dialog } from '../../../components/ui/dialog';
import { useAuth } from '@/app/context/AuthContext';
import { PageHeader } from '@/app/components/ui/page-header';

type SparePart = {
  partId: string;
  partName: string;
  unit: string;
  quantity: number;
  available: number;
};

export default function CreateMachineTypePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    nameType: '',
    description: '', // ✅ new field
    parts: [] as string[], // selected part IDs
  });

  const [open, setOpen] = useState(false);
  const [availableParts, setAvailableParts] = useState<SparePart[]>([]);
  const [loadingParts, setLoadingParts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tempParts, setTempParts] = useState<string[]>([]);

  // ✅ Fetch spare parts from backend
  useEffect(() => {
    let alive = true;

    async function fetchParts() {
      try {
        setLoadingParts(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `โหลดข้อมูลชิ้นส่วนไม่สำเร็จ (${res.status})`);
        }

        const data = await res.json();
        const items: SparePart[] = Array.isArray(data)
          ? data
          : data.items ?? [];

        if (!alive) return;
        setAvailableParts(items);
      } catch (e: any) {
        if (!alive) return;
        console.error('โหลดชิ้นส่วนล้มเหลว:', e);
        setError(e.message ?? 'ไม่สามารถโหลดข้อมูลชิ้นส่วน');
      } finally {
        if (alive) setLoadingParts(false);
      }
    }

    fetchParts();
    return () => {
      alive = false;
    };
  }, []);

  // ✅ Submit
  const handleSubmit = async () => {
    if (!form.nameType || form.parts.length === 0) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null, // ✅ include description
        partId: form.parts,
      };

      console.log('📦 ส่งข้อมูลไป backend:', payload);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text().catch(() => '');
        throw new Error(t || `สร้างประเภทเครื่องจักรล้มเหลว (${res.status})`);
      }

      alert(`✅ สร้างประเภทเครื่องจักรสำเร็จ: ${payload.machineType}`);
      setForm({ nameType: '', description: '', parts: [] });
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'มีปัญหาเครือข่าย');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-6">
          {/* ✅ Machine Type Name */}
          <div>
            <label className="block text-sm font-medium mb-1">ชื่อประเภทเครื่องจักร</label>
            <input
              type="text"
              value={form.nameType}
              onChange={(e) => setForm({ ...form, nameType: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="เช่น Conveyor, Mixer, Pump"
            />
          </div>

          {/* ✅ Description */}
          <div>
            <label className="block text-sm font-medium mb-1">รายละเอียด</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับประเภทเครื่องจักร"
            />
          </div>

          {/* ✅ Parts Section */}
          <div className="relative min-h-[150px]">
            <label className="block text-sm font-medium mb-2">ชิ้นส่วน</label>

            {form.parts.length > 0 ? (
              <table className="w-full mt-2 border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1 text-left">รหัส</th>
                    <th className="border px-2 py-1 text-left">ชื่อชิ้นส่วน</th>
                  </tr>
                </thead>
                <tbody>
                  {form.parts.map((partId) => {
                    const part = availableParts.find((p) => p.partId === partId);
                    return (
                      <tr key={partId}>
                        <td className="border px-2 py-1">{part?.partId}</td>
                        <td className="border px-2 py-1">{part?.partName}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 mt-2">ยังไม่ได้เลือกชิ้นส่วน</p>
            )}
          </div>

          {/* ✅ Buttons */}
          <div className="flex justify-between mt-4">
            <Button
              type="button"
              className="bg-blue-200 hover:bg-blue-300 text-black font-medium"
              onClick={() => {
                setTempParts(form.parts);
                setOpen(true);
              }}
            >
              เลือกชิ้นส่วน
            </Button>

            <Button
              onClick={handleSubmit}
              className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
              type="button"
            >
              บันทึกประเภทเครื่องจักร
            </Button>
          </div>
        </div>
      </div>

      {/* ✅ Modal Dialog for selecting parts */}
      <Dialog
        title="เลือกชิ้นส่วน"
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button
            onClick={() => {
              setForm({ ...form, parts: tempParts });
              setOpen(false);
            }}
            className="bg-green-200 hover:bg-green-300 text-black font-medium"
          >
            บันทึก
          </Button>
        }
      >
        {loadingParts ? (
          <p className="text-sm text-gray-500">กำลังโหลดข้อมูลชิ้นส่วน...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {availableParts.map((p) => (
              <label key={p.partId} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={p.partId}
                  checked={tempParts.includes(p.partId)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setTempParts([...tempParts, p.partId]);
                    } else {
                      setTempParts(tempParts.filter((id) => id !== p.partId));
                    }
                  }}
                />
                <span>{p.partName}</span>
              </label>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  );
}
