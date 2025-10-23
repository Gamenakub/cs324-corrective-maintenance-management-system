'use client';

import { useEffect, useState } from 'react';
import type { User } from '@/app/dto/user.dto';

type UsersListResponse =
  | User[]
  | {
      items: any[];
      total?: number;
      page?: number;
      pageSize?: number;
    };

export function useUserList(filterRole?: string) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchUsers() {
      try {
        setLoading(true);
        setError(null);

        const url = filterRole
          ? `${process.env.NEXT_PUBLIC_API_URL}/user?role=${filterRole}`
          : `${process.env.NEXT_PUBLIC_API_URL}/user`;

        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(text || `Fetch failed: ${res.status}`);
        }

        const data: UsersListResponse = await res.json();
        if (!alive) return;

        const rawItems = Array.isArray(data) ? data : data.items ?? [];
        const normalized: User[] = rawItems.map((u: any) => ({
          userId: u.user_id ?? '',
          name: u.name ?? '',
          role: u.role ?? '',
          status: u.status ?? '',
          password: u.password ?? '',
        }));
        console.log('Fetched users:', normalized);
        setUsers(
          filterRole ? normalized.filter((u) => u.role === filterRole) : normalized
        );
      } catch (err: any) {
        if (!alive) return;
        setError(err?.message ?? 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchUsers();
    return () => {
      alive = false;
    };
  }, [filterRole]);

  return { users, loading, error };
}
