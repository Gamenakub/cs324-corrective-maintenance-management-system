'use client';

import { useSearchParams } from 'next/navigation';
import TechnicianForm from '@/app/components/forms/technician-manage';

export default function Page() {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายซ่อมบำรุง{' '}
          <span className="pt-1 ml-2 text-4xl font-normal">
            {userId
              ? `/ แก้ไขช่างซ่อมบำรุง / ${userId}`
              : '/ สมัครผู้ใช้ช่างซ่อมบำรุง'}
          </span>
        </h1>
      </div>

      <div className="max-w-3xl mx-auto py-6 px-4">
        <TechnicianForm userId={userId} />
      </div>
    </div>
  );
}
