'use client';

import React from 'react';
import { Button } from '@/app/components/ui/button';
import { MachineType } from '@/app/dto/machine-type.dto';

interface MachineFormProps {
  serialNo: string | null;
  machineTypes: MachineType[];
  form: {
    serialNo: string;
    name: string;
    description: string;
    machineType: string;
    status?: string;
  };
  loadingTypes?: boolean;
  typesError?: string | null;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
  onDeactivate?: () => void;
  submitting?: boolean;
}

export default function MachineForm({
  serialNo,
  machineTypes,
  form,
  loadingTypes = false,
  typesError = null,
  onChange,
  onSubmit,
  onDeactivate,
  submitting = false,
}: MachineFormProps) {
  const isEdit = !!serialNo;

  const handleChange = (key: string, val: string) => {
    onChange(key, val);
  };

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {isEdit && (
        <div className="mb-4 p-3 border rounded bg-gray-50">
          <h3 className="font-semibold text-lg mb-2">รายละเอียดเครื่องจักร</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>
              <span className="font-medium">Serial No:</span> {form.serialNo || '-'}
            </li>
            <li>
              <span className="font-medium">ชื่อเครื่องจักร:</span> {form.name || '-'}
            </li>
            <li>
              <span className="font-medium">ประเภท:</span> {form.machineType || '-'}
            </li>
            <li>
              <span className="font-medium">รายละเอียด:</span> {form.description || '-'}
            </li>
            <li>
              <span className="font-medium">สถานะ:</span>{' '}
              <span
                className={`font-semibold ${
                  form.status === 'inactive' ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {form.status === 'inactive' ? 'ปิดการใช้งาน' : 'ใช้งานอยู่'}
              </span>
            </li>
          </ul>
        </div>
      )}

      {/* Input fields */}
      <div>
        <label className="block text-sm font-medium mb-1">Serial No</label>
        <input
          type="text"
          value={form.serialNo}
          onChange={(e) => handleChange('serialNo', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          disabled={isEdit}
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
            {loadingTypes
              ? 'กำลังโหลด...'
              : typesError
              ? 'โหลดไม่สำเร็จ'
              : '-- เลือกประเภท --'}
          </option>
          {!loadingTypes &&
            !typesError &&
            machineTypes.map((t) => (
              <option key={t.machineTypeId} value={t.machineType}>
                {t.machineType}
              </option>
            ))}
        </select>
        {typesError && <p className="text-sm text-red-600 mt-1">{typesError}</p>}
      </div>

      {/* Buttons */}
      <div className="flex justify-between items-center pt-4">
        {isEdit && (
          <Button
            onClick={onDeactivate} // ✅ เรียกฟังก์ชันเฉพาะปิดเครื่อง
            className="px-6 py-2 bg-red-200 hover:bg-red-300 text-black font-medium rounded-lg transition"
            type="button"
            disabled={submitting || form.status === 'inactive'}
          >
            {form.status === 'inactive'
              ? 'เครื่องจักรถูกปิดแล้ว'
              : submitting
              ? 'กำลังปิดการใช้งาน...'
              : 'ปิดการใช้งานเครื่องจักร'}
          </Button>
        )}

        <Button
          onClick={onSubmit} // ✅ เรียกฟังก์ชันบันทึก
          className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
          type="button"
          disabled={submitting}
        >
          {isEdit ? 'บันทึกการแก้ไข' : 'บันทึกเครื่องจักร'}
        </Button>
      </div>
    </div>
  );
}
