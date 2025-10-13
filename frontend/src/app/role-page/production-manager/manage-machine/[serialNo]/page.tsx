'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import MachineForm from '../../../../components/forms/machine-manage';
import { PageHeader } from '@/app/components/ui/page-header';

type MachineType = { machineType: string; description: string; status: string };

export default function EditMachinePage() {
  // ✅ Read serialNo from query string
  const searchParams = useSearchParams();
  const serialNo = searchParams.get('serialNo');

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);
  const [loadingMachine, setLoadingMachine] = useState(true);
  const [machineError, setMachineError] = useState<string | null>(null);

  // ✅ Load machine types
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingTypes(true);
        const res = await fetch(`${process.env.API_URL}/machine-type`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { items: MachineType[] };
        if (alive) setMachineTypes(data.items);
      } catch (err: any) {
        if (alive) setTypesError(err.message);
      } finally {
        if (alive) setLoadingTypes(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // ✅ Load machine detail based on query ?serialNo=
  useEffect(() => {
    if (!serialNo) return; // skip if query not found
    let alive = true;
    (async () => {
      try {
        setLoadingMachine(true);
        setMachineError(null);

        const res = await fetch(`${process.env.API_URL}/machine/detail?serialNo=${serialNo}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();

        if (alive) {
          setForm({
            serialNo: data.serialNo ?? serialNo,
            name: data.machineName ?? '',
            description: data.description ?? '',
            machineType: data.machineType ?? '',
          });
        }
      } catch (err: any) {
        if (alive) setMachineError(err.message);
      } finally {
        if (alive) setLoadingMachine(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [serialNo]);

  // ✅ Handlers
  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!serialNo) {
      alert('ไม่พบ Serial No ใน URL');
      return;
    }

    try {
      const res = await fetch(`${process.env.API_URL}/machine/update?serialNo=${serialNo}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serialNo: form.serialNo,
          machineName: form.name,
          description: form.description,
          machineType: form.machineType,
        }),
      });

      if (!res.ok) throw new Error(await res.text());
      alert('บันทึกการแก้ไขสำเร็จ');
    } catch (err: any) {
      alert(err.message || 'บันทึกล้มเหลว');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-3xl mx-auto py-6 px-4">
        {loadingMachine && (
          <div className="mb-4 w-full rounded-md border bg-white p-4">
            กำลังโหลดข้อมูลเครื่องจักร...
          </div>
        )}
        {machineError && (
          <div className="mb-4 w-full rounded-md border border-red-300 bg-red-50 p-4 text-red-700">
            {machineError}
          </div>
        )}
        {!loadingMachine && !machineError && serialNo && (
          <MachineForm
            serialNo={serialNo}
            machineTypes={machineTypes}
            form={form}
            loadingTypes={loadingTypes}
            typesError={typesError}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  );
}
