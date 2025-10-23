'use client';

import { useState } from 'react';

export function useCreateTechnician() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerUser = async ({
    userId,
    name,
    password,
    role = 'MT',
  }: {
    userId: string;
    name: string;
    password: string;
    role?: string;
  }) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, name, password, role }),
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
