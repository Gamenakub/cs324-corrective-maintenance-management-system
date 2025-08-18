'use client';

import { useSearchParams } from 'next/navigation';

const machines = [
  { id: 'm1', name: 'เครื่องจักร A' },
  { id: 'm2', name: 'เครื่องจักร B' },
  { id: 'm3', name: 'เครื่องจักร C' },
];

export default function RepairDetailPage() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");

  // ดึงค่าที่ส่งมาจากหน้า NewRequestPage (ผ่าน query string)
  const machineId = searchParams.get('machine') || '';
  const description = searchParams.get('description') || '';
  const deadline = searchParams.get('deadline') || '';

  const machineName = machines.find((m) => m.id === machineId)?.name || '-';

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
            <div className="flex justify-between items-center">
            <div>
                <h1 className="text-4xl font-bold">หัวหน้าฝ่ายผลิต
                  <span className="pt-1 ml-2 text-4xl font-normal">/ รายละเอียดคำขอการซ่อมบำรุง REQ-{String(requestId).padStart(3, '0')}</span>
                </h1>
            </div>
            </div>
        </div>
      <div className="max-w-3xl mx-auto bg-white shadow rounded-lg py-4 px-4 mt-4">
        <h1 className="text-3xl font-bold mb-4">คำขอการซ่อมบำรุงส่วนที่ 1</h1>

        <div className="border-b pb-3">
          <p className="font-medium text-gray-700">เครื่องจักร</p>
          <p className="text-lg">{machineName}</p>
        </div>

        <div className="border-b pb-3">
          <p className="font-medium text-gray-700">รายละเอียด</p>
          <p className="text-lg whitespace-pre-line">{description}</p>
        </div>

        <div>
          <p className="font-medium text-gray-700">Deadline</p>
          <p className="text-lg">
            {deadline ? new Date(deadline).toLocaleString() : '-'}
          </p>
        </div>
      </div>
    </div>
  );
}
