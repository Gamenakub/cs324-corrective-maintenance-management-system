'use client';

import { useState } from 'react';

export function useDeleteUser() {
  const [loading, setLoading] = useState(false);

  async function deleteUser(userId: string) {
    if (!confirm('คุณต้องการปิดการใช้งานผู้ใช้นี้หรือไม่?')) return false;

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/${userId}/delete`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `ลบผู้ใช้ไม่สำเร็จ (${res.status})`);
      }

      return true;
    } catch (err: any) {
      console.error('Delete user failed:', err);
      alert(err.message || 'เกิดข้อผิดพลาดในการลบผู้ใช้');
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { deleteUser, loading };
}
