'use client';

import React, { useEffect, useState } from 'react';
import { DataTable } from '@/app/components/ui/data-table';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { userStatusMap } from '@/app/utils/status-map';
import type { User } from '@/app/dto/user.dto';

type UsersListResponse =
  | User[]
  | {
      items: any[];
      total?: number;
      page?: number;  
      pageSize?: number;
    };

export default function UserDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr(null);

        const res = await fetch(`${process.env.API_URL}/user`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data: UsersListResponse = await res.json();
        if (!alive) return;

        const rawItems = Array.isArray(data) ? data : data.items ?? [];
        const normalized: User[] = rawItems
          .map(normalizeUser)
          .filter((u) => u.role === 'MT'); // ✅ keep only maintenance-technician

        setUsers(normalized);
      } catch (e: any) {
        if (!alive) return;
        setErr(e?.message ?? 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายซ่อมบำรุง
            <span className="pt-1 ml-2 text-4xl font-normal">/ รายชื่อช่างซ่อมบำรุง</span>
          </h1>
        </div>

        <div className="px-4 pt-4">
          {loading && (
            <div className="mb-4 w-full rounded-md border bg-white p-4">
              กำลังโหลดข้อมูลผู้ใช้...
            </div>
          )}
          {err && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {err}
            </div>
          )}
        </div>

        <SummaryCards data={users} statusMap={userStatusMap} />

        <DataTable
          type="technician"
          data={users.map((user) => ({ ...user, id: user.user_id }))}
          actionHref={(row: User & { id: string }) =>
            `/role-page/maintenance-manager/manage-technician?userId=${row.id}`
          }
        />
      </main>
    </div>
  );
}

function normalizeUser(x: any): User {
  return {
    user_id: x.user_id ?? '',
    name: x.name ?? '',
    role: x.role ?? '',
    status: x.status ?? '',
    password: x.password ?? '',
  };
}
