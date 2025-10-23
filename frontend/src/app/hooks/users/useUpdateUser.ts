'use client';

import { useState } from 'react';
import type { User } from '@/app/dto/user.dto';

export interface UpdateUserPayload {
  name?: string;
  password?: string;
  role?: string;
  status?: string;
  signPath?: string | null;
}

export function useUpdateUser() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  const updateUser = async (userId: string, payload: UpdateUserPayload) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      // ✅ ensure only allowed keys are sent
      const filteredPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, v]) => v !== undefined && v !== null)
      );

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/user/${encodeURIComponent(userId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(filteredPayload),
        }
      );

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `อัปเดตข้อมูลผู้ใช้ล้มเหลว (${res.status})`);
      }

      const data: User = await res.json();
      setSuccess(true);
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลผู้ใช้');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateUser, loading, error, success };
}
