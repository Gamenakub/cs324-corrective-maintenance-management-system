'use client';

import { User } from '@/app/dto/user.dto';
import { UserRole } from '@/app/enum/user-role.enum';
import { UserStatus } from '@/app/enum/user-status.enum';
import { useState } from 'react';

export function useCreateTechnician() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerUser = async ({
    userId,
    name,
    password,
    role,
    status = UserStatus.ACTIVE
  }: User) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, name, password, role, status}),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'สมัครผู้ใช้ล้มเหลว');
      }

      return true;
    } catch (err: any) {
      setError(err.message || 'มีปัญหาเครือข่าย');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { registerUser, loading, error };
}
