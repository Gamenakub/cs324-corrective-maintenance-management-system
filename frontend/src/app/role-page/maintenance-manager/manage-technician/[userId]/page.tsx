'use client';

import { useParams } from 'next/navigation';
import { PageHeader } from '@/app/components/ui/page-header';
import TechnicianForm from '@/app/components/forms/technician-manage';

export default function EditTechnicianPage() {
  const { userId } = useParams<{ userId: string }>();

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-3xl mx-auto py-6 px-4">
        {/* ✅ TechnicianForm already handles its own fetch/update logic */}
        <TechnicianForm userId={userId} />
      </div>
    </div>
  );
}
