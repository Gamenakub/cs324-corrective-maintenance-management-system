'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { PageHeader } from '@/app/components/ui/page-header';
import MachineForm from '../../../components/forms/machine-manage';

type MachineType = { machineType: string; description: string; status: string };

export default function CreateMachinePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);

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

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.serialNo || !form.name || !form.description || !form.machineType) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        serialNo: form.serialNo.trim(),
        machineName: form.name.trim(),
        description: form.description.trim(),
        machineType: form.machineType,
      };

      const res = await fetch(`${process.env.API_URL}/machine`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(await res.text());

      const data = await res.json();
      alert(`สร้างเครื่องจักรสำเร็จ: ${data.machineName}`);
      setForm({ serialNo: '', name: '', description: '', machineType: '' });
    } catch (err: any) {
      alert(err.message || 'มีปัญหาเครือข่าย');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-3xl mx-auto py-6 px-4">
        <MachineForm
          serialNo={null}
          machineTypes={machineTypes}
          form={form}
          loadingTypes={loadingTypes}
          typesError={typesError}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
