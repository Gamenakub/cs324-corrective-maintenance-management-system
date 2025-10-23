'use client';

import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Dialog } from '@/app/components/ui/dialog';
import { PageHeader } from '@/app/components/ui/page-header';
import { useCreateMachineType } from '@/app/hooks/machine-types/useCreateMachineType';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';
import MachineTypeForm from '@/app/components/forms/machine-type-manage'; // ✅ new reusable component

export default function CreateMachineTypePage() {
  const { createMachineType, loading } = useCreateMachineType();
  const { availableParts, loadingParts, error } = useSparePartList();

  const [form, setForm] = useState({
    nameType: '',
    description: '',
    parts: [] as string[],
  });

  const [open, setOpen] = useState(false);
  const [tempParts, setTempParts] = useState<string[]>([]);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.nameType || form.parts.length === 0) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null,
        partIds: form.parts,
      };

      const data = await createMachineType(payload);
      alert(`สร้างประเภทเครื่องจักรสำเร็จ: ${data.machineType}`);
      setForm({ nameType: '', description: '', parts: [] });
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาด');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-6">
          {/* Machine Type Name */}
          <div>
            <label className="block text-sm font-medium mb-1">
              ชื่อประเภทเครื่องจักร
            </label>
            <input
              type="text"
              value={form.nameType}
              onChange={(e) => handleChange('nameType', e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="เช่น Conveyor, Mixer, Pump"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">รายละเอียด</label>
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับประเภทเครื่องจักร"
            />
          </div>

          {/* Parts Section */}
          <div>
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
                  {form.parts.map((id) => {
                    const part = availableParts.find((p) => p.partId === id);
                    return (
                      <tr key={id}>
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

          {/* Buttons */}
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
              disabled={loading}
              className={`px-6 py-2 ${
                loading
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-green-200 hover:bg-green-300'
              } text-black font-medium rounded-lg transition`}
              type="button"
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึกประเภทเครื่องจักร'}
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog */}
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
                    if (e.target.checked)
                      setTempParts([...tempParts, p.partId]);
                    else
                      setTempParts(tempParts.filter((id) => id !== p.partId));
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
