'use client';

import React, { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Dialog } from '@/app/components/ui/dialog';
import type { SparePart } from '@/app/dto/spare-part.dto';
import type { MachineType } from '@/app/dto/machine-type.dto';

interface MachineTypeFormProps {
  machineType?: MachineType | null; // null when creating, object when editing
  availableParts: SparePart[];
  loadingParts?: boolean;
  partsError?: string | null;
  form: {
    nameType: string;
    description: string;
    parts: string[];
  };
  onChange: (field: string, value: any) => void;
  onSubmit: () => void;
}

export default function MachineTypeForm({
  machineType,
  availableParts,
  loadingParts = false,
  partsError = null,
  form,
  onChange,
  onSubmit,
}: MachineTypeFormProps) {
  const isEdit = !!machineType;
  const [open, setOpen] = useState(false);
  const [tempParts, setTempParts] = useState<string[]>(form.parts || []);

  const handleSaveParts = () => {
    onChange('parts', tempParts);
    setOpen(false);
  };

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {/* ✅ Show machine type info when editing */}
      {isEdit && (
        <div className="mb-4 p-3 border rounded bg-gray-50">
          <h3 className="font-semibold text-lg mb-2">รายละเอียดประเภทเครื่องจักร</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>
              <span className="font-medium">ชื่อประเภท:</span> {machineType?.machineType ?? '-'}
            </li>
            <li>
              <span className="font-medium">รายละเอียด:</span> {machineType?.description ?? '-'}
            </li>
          </ul>
        </div>
      )}

      {/* Editable Fields */}
      <div>
        <label className="block text-sm font-medium mb-1">ชื่อประเภทเครื่องจักร</label>
        <input
          type="text"
          value={form.nameType}
          onChange={(e) => onChange('nameType', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          placeholder="เช่น Conveyor, Mixer, Pump"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">รายละเอียด</label>
        <textarea
          value={form.description}
          onChange={(e) => onChange('description', e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded px-3 py-2"
          placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับประเภทเครื่องจักร"
        />
      </div>

      {/* Parts Section */}
      <div>
        <label className="block text-sm font-medium mb-1">ชิ้นส่วนที่ใช้</label>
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
                    <td className="border px-2 py-1">{part?.partId ?? id}</td>
                    <td className="border px-2 py-1">{part?.partName ?? '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-sm italic mt-1">ยังไม่ได้เลือกชิ้นส่วน</p>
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
          onClick={onSubmit}
          className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
          type="button"
        >
          {isEdit ? 'บันทึกการแก้ไข' : 'บันทึกประเภทเครื่องจักร'}
        </Button>
      </div>

      {/* Parts Selection Dialog */}
      <Dialog
        title="เลือกชิ้นส่วน"
        open={open}
        onOpenChange={setOpen}
        footer={
          <Button
            onClick={handleSaveParts}
            className="bg-green-200 hover:bg-green-300 text-black font-medium"
          >
            บันทึก
          </Button>
        }
      >
        {loadingParts ? (
          <p className="text-sm text-gray-500">กำลังโหลดข้อมูลชิ้นส่วน...</p>
        ) : partsError ? (
          <p className="text-sm text-red-500">{partsError}</p>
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
                    else setTempParts(tempParts.filter((id) => id !== p.partId));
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
