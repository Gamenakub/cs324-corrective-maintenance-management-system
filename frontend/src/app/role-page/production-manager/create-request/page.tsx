'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { DeleteOutline } from '@mui/icons-material';
import { PageHeader } from '@/app/components/ui/page-header';
import { useAuth } from '@/app/context/AuthContext';
import type { Machine } from '@/app/dto/machine.dto';

type MachinesListResponse =
  | Machine[]
  | {
      items: Machine[];
      total?: number;
      page?: number;
      pageSize?: number;
    };

export default function NewRequestPage() {
  const { user } = useAuth();

  const [machines, setMachines] = useState<Machine[]>([]);
  const [loadingMachines, setLoadingMachines] = useState(true);
  const [requests, setRequests] = useState([
    { machine: '', description: '', deadline: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  // ✅ Fetch available machines
  useEffect(() => {
    let alive = true;

    async function fetchMachines() {
      try {
        setLoadingMachines(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) throw new Error(`โหลดข้อมูลเครื่องจักรล้มเหลว (${res.status})`);

        const data: MachinesListResponse = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];

        // ✅ Normalize field names from backend
        const normalized = items.map((m: any) => ({
          serialNo: m.serial_no ?? m.serialNo,
          machineName: m.machine_name ?? m.machineName,
          machineType: m.machine_type ?? m.machineType,
          description: m.description ?? '',
          machineStatus: m.machine_status ?? m.machineStatus,
          repairStatus: m.repair_status ?? m.repairStatus,
        }));

        // ✅ Only show available machines
        const filtered = normalized.filter(
          (m) =>
            m.machineStatus?.toLowerCase() === 'active' &&
            m.repairStatus?.toLowerCase().includes('available')
        );

        if (alive) setMachines(filtered);
      } catch (err) {
        console.error('❌ Load machines failed:', err);
      } finally {
        if (alive) setLoadingMachines(false);
      }
    }

    fetchMachines();
    return () => {
      alive = false;
    };
  }, []);

  // ✅ Add / update / remove form rows
  const handleAddRequest = () =>
    setRequests([...requests, { machine: '', description: '', deadline: '' }]);

  const handleChange = (index: number, field: string, value: string) => {
    const updated = [...requests];
    (updated[index] as any)[field] = value;
    setRequests(updated);
  };

  const handleRemoveRequest = (index: number) => {
    if (requests.length === 1) return;
    const updated = [...requests];
    updated.splice(index, 1);
    setRequests(updated);
  };

  // ✅ Submit to backend
  const handleSubmit = async () => {
    const hasEmpty = requests.some(
      (r) => !r.machine || !r.description.trim() || !r.deadline
    );
    if (hasEmpty) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วนทุกคำขอ');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        requests: requests.map((r) => ({
          serialNo: r.machine,
          description: r.description.trim(),
          deadline: new Date(r.deadline).toISOString(),
          requestedBy: user?.id ?? 'pm', // fallback
          requestTo: 'mm', // Maintenance manager
        })),
      };

      console.log('📤 Sending payload:', payload);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/maintenance-request`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(text || `ส่งคำขอล้มเหลว (${res.status})`);
      }

      const data = await res.json();

      alert(
        `✅ สร้างคำขอสำเร็จ จำนวน ${data.items?.length ?? 0} รายการ\n` +
          data.items
            .map(
              (item: any) =>
                `#${item.repairRequestId} (${item.machine?.serialNo ?? '-'}) - ${item.status}`
            )
            .join('\n')
      );

      setRequests([{ machine: '', description: '', deadline: '' }]);
    } catch (err: any) {
      console.error('❌ Submit failed:', err);
      alert(err.message || 'เกิดข้อผิดพลาดขณะส่งข้อมูล');
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Render
  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-7xl mx-auto py-6 px-4 flex gap-6">
        {/* Left: Form */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">สร้างคำขอซ่อมบำรุง</h1>
          </div>

          {requests.map((req, index) => (
            <div
              key={index}
              className="border border-gray-300 bg-white rounded-lg p-4 shadow-sm space-y-4 relative"
            >
              {requests.length > 1 && (
                <button
                  onClick={() => handleRemoveRequest(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  type="button"
                >
                  <DeleteOutline />
                </button>
              )}

              <h2 className="text-lg font-medium">ส่วนที่ {index + 1}</h2>

              {/* Machine */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  เลือกเครื่องจักร
                </label>
                {loadingMachines ? (
                  <div className="text-gray-500 text-sm">กำลังโหลด...</div>
                ) : (
                  <select
                    value={req.machine}
                    onChange={(e) =>
                      handleChange(index, 'machine', e.target.value)
                    }
                    className="w-full border border-gray-300 rounded px-3 py-2 text-black bg-white"
                  >
                    <option value="">-- เลือกเครื่องจักร --</option>
                    {machines.map((m) => (
                      <option key={m.serialNo} value={m.serialNo}>
                        {m.machineName ?? '(ไม่มีชื่อ)'} ({m.serialNo})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  รายละเอียด
                </label>
                <textarea
                  value={req.description}
                  onChange={(e) =>
                    handleChange(index, 'description', e.target.value)
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  กำหนดเสร็จ
                </label>
                <input
                  type="datetime-local"
                  value={req.deadline}
                  onChange={(e) =>
                    handleChange(index, 'deadline', e.target.value)
                  }
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
            </div>
          ))}

          {/* Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              className="bg-blue-200 hover:bg-blue-300 text-black font-medium"
              onClick={handleAddRequest}
              type="button"
            >
              + เพิ่มส่วนที่ต้องซ่อมบำรุง
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className={`px-6 py-2 ${
                submitting
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-green-200 hover:bg-green-300'
              } text-black font-medium rounded-lg transition`}
              type="button"
            >
              {submitting ? 'กำลังส่ง...' : 'ส่งคำขอทั้งหมด'}
            </Button>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-1/2 max-h-[80vh] overflow-y-auto p-4 bg-gray-50 border rounded shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Preview คำขอ</h2>
          {requests.map((req, i) => (
            <div
              key={i}
              className="border border-gray-200 p-3 rounded bg-white mb-4"
            >
              <p>
                <strong>เครื่องจักร:</strong>{' '}
                {machines.find((m) => m.serialNo === req.machine)
                  ?.machineName || '-'}
              </p>
              <p>
                <strong>รายละเอียด:</strong> {req.description || '-'}
              </p>
              <p>
                <strong>กำหนดเสร็จ:</strong>{' '}
                {req.deadline
                  ? new Date(req.deadline).toLocaleString()
                  : '-'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
