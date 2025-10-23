'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { useUserDetail } from '@/app/hooks/users/useUserDetail'; // ✅ import your hook

type TechnicianFormProps = {
  userId: string | null;
};

export default function TechnicianForm({ userId }: TechnicianFormProps) {
  const isEdit = Boolean(userId);

  // ✅ use custom hook for fetching user detail
  const { user, loading: loadingDetail, error: detailError } = useUserDetail(userId ?? '');

  const [form, setForm] = useState({
    userId: '',
    name: '',
    password: '',
  });

  /** ✅ When user detail changes, populate form */
  useEffect(() => {
    if (user) {
      setForm({
        userId: user.userId ?? '',
        name: user.name ?? '',
        password: '',
      });
    } else if (!isEdit) {
      setForm({ userId: '', name: '', password: '' });
    }
  }, [user, isEdit]);

  /** ✅ Handle input changes */
  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  /** ✅ Handle form submission */
  const handleSubmit = async () => {
    if (!form.userId || !form.name || (!isEdit && !form.password)) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        userId: form.userId.trim(),
        name: form.name.trim(),
        ...(form.password ? { password: form.password.trim() } : {}),
        role: 'MT',
      };

      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(form.userId)}`
        : `${process.env.NEXT_PUBLIC_API_URL}/users`;

      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || (isEdit ? 'แก้ไขข้อมูลล้มเหลว' : 'สร้างผู้ใช้ล้มเหลว'));
      }

      const data = await res.json();
      alert(
        isEdit
          ? `แก้ไขสำเร็จ: ${data.user_id} (${data.name})`
          : `สร้างช่างซ่อมบำรุงสำเร็จ: ${data.user_id} (${data.name})`
      );

      if (!isEdit) setForm({ userId: '', name: '', password: '' });
    } catch (err: any) {
      alert(err.message || 'มีปัญหาเครือข่าย');
    }
  };

  const submitLabel = isEdit ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้';

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {isEdit && loadingDetail && (
        <p className="text-sm text-gray-600">กำลังโหลดข้อมูลช่าง...</p>
      )}
      {detailError && (
        <p className="text-sm text-red-600">{detailError}</p>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">รหัสผู้ใช้</label>
        <input
          type="text"
          value={form.userId}
          onChange={(e) => handleChange('userId', e.target.value)}
          disabled={isEdit}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">ชื่อ-นามสกุล</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      {!isEdit && (
        <div>
          <label className="block text-sm font-medium mb-1">รหัสผ่าน</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => handleChange('password', e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2"
          />
        </div>
      )}

      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
          type="button"
          disabled={loadingDetail}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
