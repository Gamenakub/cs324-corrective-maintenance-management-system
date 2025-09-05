'use client';

import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Dialog } from '../../../components/ui/dialog';
import { useAuth } from '@/app/context/AuthContext';

export default function CreateMachineTypePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    nameType: '',
    parts: [] as string[], // selected part IDs
  });

  const [open, setOpen] = useState(false); // control modal

  // 🔹 Dummy part data
  const availableParts = [
    { id: 'p1', name: 'มอเตอร์ไฟฟ้า' },
    { id: 'p2', name: 'สายพาน' },
    { id: 'p3', name: 'เฟือง' },
    { id: 'p4', name: 'ลูกปืน' },
    { id: 'p5', name: 'ใบพัด' },
  ];

  const [tempParts, setTempParts] = useState<string[]>([]); // temporary inside modal

  const handleSubmit = async () => {
    if (!form.nameType || form.parts.length === 0) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        nameType: form.nameType.trim(),
        parts: form.parts,
        createdBy: user?.id,
      };

      console.log('📦 ส่งข้อมูลไป backend:', payload);

      alert(`สร้างประเภทเครื่องจักรสำเร็จ: ${payload.nameType}`);
      setForm({ nameType: '', parts: [] });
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
          <span className="pt-1 ml-2 text-4xl font-normal">/ สร้างประเภทเครื่องจักร</span>
        </h1>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-6">
          
          {/* Machine Type Name */}
          <div>
            <label className="block text-sm font-medium mb-1">ชื่อประเภทเครื่องจักร</label>
            <input
              type="text"
              value={form.nameType}
              onChange={(e) => setForm({ ...form, nameType: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          {/* Parts Section */}
          <div className="relative min-h-[150px]">
            <label className="block text-sm font-medium mb-2">ชิ้นส่วน</label>

            {/* Selected Parts Table */}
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
                    const part = availableParts.find((p) => p.id === partId);
                    return (
                      <tr key={partId}>
                        <td className="border px-2 py-1">{part?.id}</td>
                        <td className="border px-2 py-1">{part?.name}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500 mt-2">ยังไม่ได้เลือกชิ้นส่วน</p>
            )}

          </div>
          {/* Submit & Edit Parts Buttons */}
          <div className="flex justify-between mt-4">
            {/* Left: Edit Parts */}
            <Button
              type="button"
              className="bg-blue-200 hover:bg-blue-300 text-black font-medium"
              onClick={() => {
                setTempParts(form.parts); // copy current selection into modal
                setOpen(true);
              }}
            >
              เลือกชิ้นส่วน
            </Button>

            {/* Right: Save Machine Type */}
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

      {/* Modal Dialog */}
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
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {availableParts.map((p) => (
            <label key={p.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                value={p.id}
                checked={tempParts.includes(p.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setTempParts([...tempParts, p.id]);
                  } else {
                    setTempParts(tempParts.filter((id) => id !== p.id));
                  }
                }}
              />
              <span>{p.name}</span>
            </label>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
