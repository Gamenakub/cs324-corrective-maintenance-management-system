'use client';

import { useState } from 'react';
import type { User } from '@/app/dto/user.dto';

export function useUpdateUser() {
  const [loading, setLoading] = useState(false);

  async function updateUser(userId: string, updates: Partial<User>) {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updates),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `อัปเดตผู้ใช้ไม่สำเร็จ (${res.status})`);
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('Update user failed:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { updateUser, loading };
}
