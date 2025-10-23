'use client';

import React from 'react';
import { DataTable } from '@/app/components/ui/data-table';
import { SummaryCards } from '@/app/components/ui/summary-card';
import { userStatusMap } from '@/app/utils/status-map';
import { useUserList } from '@/app/hooks/users/useUserList';
import type { User } from '@/app/dto/user.dto';

export default function UserDashboard() {
  const { users, loading, error } = useUserList('MT');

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
          {error && (
            <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        <SummaryCards data={users} statusMap={userStatusMap} />

        <DataTable
          type="technician"
          data={users.map((user) => ({ ...user, id: user.userId }))}
          actionHref={(row: User & { id: string }) =>
            `/role-page/maintenance-manager/manage-technician?userId=${row.id}`
          }
        />
      </main>
    </div>
  );
}
