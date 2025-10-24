'use client';

import React, { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Dialog } from '@/app/components/ui/dialog';
import type { SparePart } from '@/app/dto/spare-part.dto';
import type { MachineType } from '@/app/dto/machine-type.dto';

interface MachineTypeFormProps {
  machineType?: MachineType | null;
  availableParts: SparePart[];
  loadingParts?: boolean;
  partsError?: string | null;
  form: {
    nameType: string;
    description: string;
    parts: number[];
  };
  onChange: (field: string, value: any) => void;
  onSubmit: () => void;
  submitting?: boolean;
}

export default function MachineTypeForm({
  machineType,
  availableParts,
  loadingParts = false,
  partsError = null,
  form,
  onChange,
  onSubmit,
  submitting = false,
}: MachineTypeFormProps) {
  const safeForm = form ?? { nameType: '', description: '', parts: [] };
  const isEdit = !!machineType;

  const [open, setOpen] = useState(false);
  const [tempParts, setTempParts] = useState<number[]>(safeForm.parts || []);

  const handleSaveParts = () => {
    onChange('parts', tempParts);
    setOpen(false);
  };
  console.log(machineType,availableParts);
  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {/* Info section (edit only) */}
      {isEdit && (
        <div className="mb-4 p-3 border rounded bg-gray-50">
          <h3 className="font-semibold text-lg mb-2">รายละเอียดประเภทเครื่องจักร</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>
              <span className="font-medium">ชื่อประเภท:</span>{' '}
              {machineType?.machineType ?? '-'}
            </li>
            <li>
              <span className="font-medium">รายละเอียด:</span>{' '}
              {machineType?.description ?? '-'}
            </li>
          </ul>
        </div>
      )}

      {/* Editable fields */}
      <div>
        <label className="block text-sm font-medium mb-1">ชื่อประเภทเครื่องจักร</label>
        <input
          type="text"
          value={safeForm.nameType}
          onChange={(e) => onChange('nameType', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          placeholder="เช่น Conveyor, Mixer, Pump"
          disabled={submitting}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">รายละเอียด</label>
        <textarea
          value={safeForm.description}
          onChange={(e) => onChange('description', e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded px-3 py-2"
          placeholder="คำอธิบายเพิ่มเติมเกี่ยวกับประเภทเครื่องจักร"
          disabled={submitting}
        />
      </div>

      {/* Parts table */}
      <div>
        <label className="block text-sm font-medium mb-1">ชิ้นส่วนที่ใช้</label>

        {loadingParts ? (
          <p className="text-gray-500 text-sm">กำลังโหลดข้อมูลชิ้นส่วน...</p>
        ) : partsError ? (
          <p className="text-red-500 text-sm">{partsError}</p>
        ) : safeForm.parts.length > 0 ? (
          <table className="w-full mt-2 border text-sm rounded-md overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1 text-left">รหัสชิ้นส่วน</th>
                <th className="border px-2 py-1 text-left">ชื่อชิ้นส่วน</th>
                <th className="border px-2 py-1 text-left">หน่วย</th>
                <th className="border px-2 py-1 text-right">จำนวนที่มี</th>
              </tr>
            </thead>
            <tbody>
              {safeForm.parts.map((id) => {
                const part = availableParts.find((p) => Number(p.partId) === id); // ✅ numeric comparison
                return (
                  <tr key={id}>
                    <td className="border px-2 py-1">{part?.partId ?? id}</td>
                    <td className="border px-2 py-1">{part?.partName ?? '-'}</td>
                    <td className="border px-2 py-1">{part?.unit ?? '-'}</td>
                    <td className="border px-2 py-1 text-right">
                      {part?.available ?? '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-sm italic mt-1">
            ยังไม่ได้เลือกชิ้นส่วน
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-between mt-4">
        <Button
          type="button"
          className="bg-blue-200 hover:bg-blue-300 text-black font-medium"
          onClick={() => {
            setTempParts(safeForm.parts);
            setOpen(true);
          }}
          disabled={submitting}
        >
          เลือกชิ้นส่วน
        </Button>

        <Button
          onClick={onSubmit}
          disabled={submitting}
          className={`px-6 py-2 ${
            submitting
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-green-200 hover:bg-green-300'
          } text-black font-medium rounded-lg transition`}
          type="button"
        >
          {submitting
            ? 'กำลังบันทึก...'
            : isEdit
            ? 'บันทึกการแก้ไข'
            : 'บันทึกประเภทเครื่องจักร'}
        </Button>
      </div>

      {/* Dialog for selecting parts */}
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
            {availableParts.map((p) => {
              const pid = Number(p.partId); // ✅ ensure numeric ID
              return (
                <label key={pid} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    value={pid}
                    checked={tempParts.includes(pid)} // ✅ compare numbers
                    onChange={(e) => {
                      if (e.target.checked)
                        setTempParts((prev) => [...prev, pid]);
                      else
                        setTempParts((prev) =>
                          prev.filter((id) => id !== pid)
                        );
                    }}
                  />
                  <span>{p.partName}</span>
                </label>
              );
            })}
          </div>
        )}
      </Dialog>
    </div>
  );
}
