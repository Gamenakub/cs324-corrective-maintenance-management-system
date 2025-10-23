'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/app/components/ui/button';

type TechnicianDetail = {
  user_id: string;
  name: string;
  role: string;
  status: string;
};

export default function TechnicianForm({ userId }: { userId: string | null }) {
  const isEdit = !!userId;

  const [form, setForm] = useState({
    userId: '',
    name: '',
    password: '',
  });

  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // โหลดข้อมูลตอนแก้ไข
  useEffect(() => {
    if (!isEdit) {
      setForm({ userId: '', name: '', password: '' });
      setDetailError(null);
      setLoadingDetail(false);
      return;
    }

    let alive = true;
    (async () => {
      try {
        setLoadingDetail(true);
        setDetailError(null);

        // ✅ Adjusted API endpoint — works with NestJS getById or detail query
        const res = await fetch(
          `${process.env.API_URL}/users/detail?userId=${encodeURIComponent(userId!)}`,
          {
            method: 'GET',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
          },
        );

        if (!res.ok)
          throw new Error(await res.text().catch(() => `Fetch failed: ${res.status}`));

        const data = (await res.json()) as TechnicianDetail;
        console.log('Loaded user detail:', data);

        if (!alive) return;
        setForm({
          userId: data.user_id ?? '',
          name: data.name ?? '',
          password: '',
        });
      } catch (e: any) {
        if (!alive) return;
        setDetailError(e?.message ?? 'ไม่พบข้อมูลช่างซ่อมบำรุง');
      } finally {
        if (alive) setLoadingDetail(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [isEdit, userId]);

  const handleChange = (k: string, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.userId || !form.name || (!isEdit && !form.password)) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        userId: form.userId.trim(),
        name: form.name.trim(),
        password: form.password.trim(),
        role: 'MT',
      };

      let res: Response;
      if (isEdit) {
        res = await fetch(
          `${process.env.API_URL}/users/${encodeURIComponent(form.userId)}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload),
          },
        );
      } else {
        res = await fetch(`${process.env.API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const t = await res.text().catch(() => '');
        alert(t || (isEdit ? 'แก้ไขข้อมูลล้มเหลว' : 'สร้างช่างซ่อมบำรุงล้มเหลว'));
        return;
      }

      const data = (await res.json()) as TechnicianDetail;
      alert(
        isEdit
          ? `แก้ไขสำเร็จ: ${data.user_id} (${data.name})`
          : `สร้างช่างซ่อมบำรุงสำเร็จ: ${data.user_id} (${data.name})`,
      );

      if (!isEdit) setForm({ userId: '', name: '', password: '' });
    } catch (err) {
      console.error(err);
      alert('มีปัญหาเครือข่าย');
    }
  };

  const submitLabel = isEdit ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้';

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {isEdit && (loadingDetail || detailError) && (
        <div className="mb-2">
          {loadingDetail && (
            <p className="text-sm text-gray-600">กำลังโหลดข้อมูลช่าง...</p>
          )}
          {detailError && (
            <p className="text-sm text-red-600">{detailError}</p>
          )}
        </div>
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
