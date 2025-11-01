'use client';

import { Button } from '@/app/components/ui/button';
import React from 'react';

type PartFormProps = {
  form: {
    partName: string;
    unit: string;
    quantity: string;
    available: string;
  };
  units: string[];
  loading?: boolean;
  isEdit?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
};

export default function PartManageForm({
  form,
  units,
  loading = false,
  isEdit = false,
  onChange,
  onSubmit,
}: PartFormProps) {
  if (loading) {
    return (
      <div className="p-6 border border-gray-200 bg-white rounded-lg shadow-sm text-center">
        กำลังโหลดข้อมูล...
      </div>
    );
  }

  const handleQuantityChange = (value: string) => {
    // อนุญาตเฉพาะจำนวนเต็มบวกเท่านั้น
    const num = Number(value);
    if (Number.isInteger(num) && num >= 0) {
      onChange('quantity', value);
      onChange('available', value);
    }
  };

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {/* Part Name */}
      <div>
        <label className="block text-sm font-medium mb-1">ชื่ออะไหล่</label>
        <input
          type="text"
          value={form.partName}
          onChange={(e) => onChange('partName', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          placeholder="เช่น Bearing, Bolt, Motor"
        />
      </div>

      {/* Quantity */}
      <div>
        <label className="block text-sm font-medium mb-1">จำนวนที่สต็อก</label>
        <input
          type="number"
          min={0}
          value={form.quantity}
          onChange={(e) => handleQuantityChange(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      {/* Available */}
      <div>
        <label className="block text-sm font-medium mb-1">จำนวนที่ใช้ได้</label>
        <input
          type="number"
          min={0}
          value={form.available}
          onChange={(e) => onChange('available', e.target.value)}
          readOnly
          className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-100"
        />
      </div>

      {/* Unit */}
      <div>
        <label className="block text-sm font-medium mb-1">หน่วย</label>
        <input
          list="unit-options"
          type="text"
          value={form.unit}
          onChange={(e) => onChange('unit', e.target.value)}
          placeholder="เช่น pcs, L, m, kg"
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
        <datalist id="unit-options">
          {units.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          onClick={onSubmit}
          className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
          type="button"
        >
          {isEdit ? 'บันทึกการแก้ไข' : 'สร้างอะไหล่'}
        </Button>
      </div>
    </div>
  );
}
