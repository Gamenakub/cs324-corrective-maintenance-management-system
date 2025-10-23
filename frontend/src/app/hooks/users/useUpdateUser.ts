'use client';

import { useState } from 'react';
import type { User } from '@/app/dto/user.dto';
import { UserRole } from '@/app/enum/user-role.enum';
import { UserStatus } from '@/app/enum/user-status.enum';

export interface UpdateUserPayload {
  name?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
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

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `อัปเดตข้อมูลผู้ใช้ล้มเหลว (${res.status})`);
      }
      setSuccess(true);
      const data: User = await res.json();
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
