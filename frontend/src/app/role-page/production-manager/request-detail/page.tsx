'use client';

import { Button } from '@/app/components/ui/button';
import { PrintOutlined } from '@mui/icons-material';
import { useSearchParams } from 'next/navigation';
import router from 'next/router';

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

  const goToRequisitionForm = () => {
    window.open(
    `/form/requisition-form`,"_blank"
  );
  };

  const goToPurchaseOrder = () => {
    window.open(`/form/purchase-order`,"_blank");
  };

  const goToMaintenanceReport = () => {
    window.open(`/form/maintenance-report`,"_blank");
  };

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
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">คำขอการซ่อมบำรุงส่วนที่ 1</h1>
          <Button onClick={goToRequisitionForm} className="flex items-center bg-white gap-1 h-10 px-4 hover:bg-green-200 text-black font-medium">
            <PrintOutlined className="w-4 h-4 text-black ml-2" />
          </Button>
          <Button onClick={goToPurchaseOrder} className="flex items-center bg-white gap-1 h-10 px-4 hover:bg-green-200 text-black font-medium">
            <PrintOutlined className="w-4 h-4 text-black ml-2" />
          </Button>
          <Button onClick={goToMaintenanceReport} className="flex items-center bg-white gap-1 h-10 px-4 hover:bg-green-200 text-black font-medium">
            <PrintOutlined className="w-4 h-4 text-black ml-2" />
          </Button> 
        </div>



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
