'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import { NotificationsOutlined, AccountCircleOutlined, DeleteOutline } from '@mui/icons-material';
import { request } from 'http';
import { useAuth } from '@/app/context/AuthContext';

const machines = [
  { id: 'm1', name: 'เครื่องจักร A' },
  { id: 'm2', name: 'เครื่องจักร B' },
  { id: 'm3', name: 'เครื่องจักร C' },
];

export default function NewRequestPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [requests, setRequests] = useState([{ machine: '', description: '', deadline: '' }]);
  const [showPreview, setShowPreview] = useState(true);

  const handleAddRequest = () => {
    setRequests([...requests, { machine: '', description: '', deadline: '' }]);
  };

  const handleChange = (index: number, field: string, value: string) => {
    const updated = [...requests];
    updated[index][field as keyof typeof updated[0]] = value;
    setRequests(updated);
  };

  const handleRemoveRequest = (index: number) => {
    if (requests.length === 1) return;
    const updated = [...requests];
    updated.splice(index, 1);
    setRequests(updated);
  };

const handleSubmit = async () => {
  const hasEmpty = requests.some((r) => !r.machine || !r.description || !r.deadline);
  if (hasEmpty) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วนทุกคำขอ');
    return;
  }

  try {
    const payload = {
      requests: requests.map((r) => ({
        serialNo: r.machine,
        requestedBy: user?.id,
        description: r.description.trim(),
        deadline: r.deadline,
        requestTo: "mm",
      })),
    };
    
    const res = await fetch(`${process.env.API_URL}/maintenance-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    console.log(user?.id)

    if (!res.ok) {
      let message = 'ส่งคำขอล้มเหลว';
      try {
        const t = await res.text();
        if (t) message = t;
      } catch {}
      alert(message);
      return;
    }

    const data = await res.json();
    alert(`สร้างคำขอสำเร็จ จำนวน ${data.items?.length ?? 0} รายการ`);
    setRequests([{ machine: '', description: '', deadline: '' }]);
  } catch (err) {
    console.error(err);
    alert('มีปัญหาเครือข่าย');
  }
};

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold">หัวหน้าฝ่ายผลิต
              <span className="pt-1 ml-2 text-4xl font-normal">/ สร้างคำขอการซ่อมบำรุง</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 px-4 flex gap-6">
        {/* Left: Form */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">คำขอการซ่อมบำรุง</h1>
            <Button
              className="bg-yellow-200 hover:bg-yellow-300 text-black font-medium"
              onClick={() => setShowPreview(!showPreview)}
              type="button"
            >
              {showPreview ? 'ซ่อน Preview' : 'แสดง Preview'}
            </Button>
          </div>

          {requests.map((req, index) => (
            <div key={index} className="border border-gray-300 bg-white rounded-lg p-4 shadow-sm space-y-4 relative">
              {requests.length > 1 && (
                <button
                  onClick={() => handleRemoveRequest(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  title="ลบคำขอนี้"
                  type="button"
                >
                  <DeleteOutline />
                </button>
              )}

              <h2 className="text-lg font-medium">ส่วนที่ {index + 1}</h2>

              <div>
                <label className="block text-sm font-medium mb-1">เลือกเครื่องจักร</label>
                <select
                  value={req.machine}
                  onChange={(e) => handleChange(index, 'machine', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="">-- เลือกเครื่องจักร --</option>
                  {machines.map((machine) => (
                    <option key={machine.id} value={machine.id}>
                      {machine.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">รายละเอียด</label>
                <textarea
                  value={req.description}
                  onChange={(e) => handleChange(index, 'description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Deadline</label>
                <input
                  type="datetime-local"
                  value={req.deadline}
                  onChange={(e) => handleChange(index, 'deadline', e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
            </div>
          ))}

          <div className="flex justify-between gap-4">
            <Button
              className="w-fit bg-blue-200 hover:bg-blue-300 text-black font-medium"
              onClick={handleAddRequest}
              type="button"
            >
              + เพิ่มส่วนที่ต้องซ่อมบำรุง
            </Button>

            <Button
                onClick={() => {
                  const hasEmpty = requests.some(
                    (r) => !r.machine || !r.description || !r.deadline
                  );
                  if (hasEmpty) {
                    alert('กรุณากรอกข้อมูลให้ครบถ้วนทุกคำขอ');
                    return;
                  }
                  handleSubmit();
                  console.log('Requests submitted:', requests);
                }}
                className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
                type="button"
              >
                ส่งคำขอทั้งหมด
              </Button>
          </div>
        </div>

        {/* Right: Preview Panel */}
        {showPreview && (
          <div className="w-1/2 max-h-[80vh] overflow-y-auto p-4 bg-gray-50 border rounded shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-4">ข้อมูล Preview</h2>
              {requests.map((req, i) => (
                <div key={i} className="border border-gray-200 p-3 rounded bg-white mb-4">
                  <p><strong>เครื่องจักร:</strong> {machines.find((m) => m.id === req.machine)?.name || '-'}</p>
                  <p><strong>รายละเอียด:</strong> {req.description || '-'}</p>
                  <p><strong>Deadline:</strong> {req.deadline ? new Date(req.deadline).toLocaleString() : '-'}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
