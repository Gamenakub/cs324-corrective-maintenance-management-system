'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import { useUserDetail } from '@/app/hooks/users/useUserDetail';
import { useUpdateUser } from '@/app/hooks/users/useUpdateUser';
import { useDeleteUser } from '@/app/hooks/users/useDeleteUser';
import { UserStatus } from '@/app/enum/user-status.enum';

type TechnicianFormProps = {
  userId: string;
};

export default function TechnicianForm({ userId }: TechnicianFormProps) {
  const router = useRouter();
  const { user, loading: loadingDetail, error: detailError } = useUserDetail(userId);
  const { updateUser, loading: updating, error: updateError, success } = useUpdateUser();
  const { deleteUser, loading: deleting } = useDeleteUser();

  const [form, setForm] = useState({ name: '', password: '' });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name ?? '', password: '' });
    }
  }, [user]);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      alert('กรุณากรอกชื่อให้ครบถ้วน');
      return;
    }

    try {
      const payload: Record<string, any> = { name: form.name.trim() };
      if (form.password.trim()) payload.password = form.password.trim();

      const ok = await updateUser(userId, payload);
      if (ok) alert('แก้ไขข้อมูลผู้ใช้สำเร็จ');
    } catch (err: any) {
      alert(err.message || 'อัปเดตข้อมูลไม่สำเร็จ');
    }
  };

  const handleDeactivate = async () => {
    const ok = await deleteUser(userId);
    if (ok) {
      alert('ปิดการใช้งานผู้ใช้เรียบร้อยแล้ว');
      router.push('/role-page/maintenance-manager/technician-dashboard');
    }
  };

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {loadingDetail && <p className="text-sm text-gray-600">กำลังโหลดข้อมูล...</p>}
      {detailError && <p className="text-sm text-red-600">{detailError}</p>}

      {user && (
        <>
          <div className="mb-4 p-3 bg-gray-50 border rounded">
            <p>
              <span className="font-medium">รหัสผู้ใช้:</span> {user.userId}
            </p>
            <p>
              <span className="font-medium">บทบาท:</span> {user.role}
            </p>
            <p>
              <span className="font-medium">สถานะ:</span>{' '}
              <span
                className={`font-semibold ${
                  user.status === UserStatus.ACTIVE ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {user.status}
              </span>
            </p>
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

          <div className="flex justify-between items-center pt-4">
            <Button
              onClick={handleDeactivate}
              disabled={deleting || user.status === UserStatus.INACTIVE}
              className="px-6 py-2 bg-red-200 hover:bg-red-300 text-black font-medium rounded-lg transition"
            >
              {user.status === UserStatus.INACTIVE
                ? 'ผู้ใช้ถูกปิดแล้ว'
                : deleting
                ? 'กำลังปิดการใช้งาน...'
                : 'ปิดการใช้งานผู้ใช้'}
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={updating}
              className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
            >
              {updating ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
