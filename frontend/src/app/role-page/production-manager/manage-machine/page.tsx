'use client';

import MachineForm from '../../../components/forms/machine-manage';
import { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';
import { PageHeader } from '@/app/components/ui/page-header';


type MachineType = { 
  machineType: string,
  description: string, 
  status: string 
};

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
        setTypesError(null);

        const res = await fetch(`${process.env.API_URL}/machine-types`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) {
          const t = await res.text().catch(() => '');
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data = (await res.json()) as { items: MachineType[] };
        if (!alive) return;

        setMachineTypes(data.items);
      } catch (e: any) {
        if (!alive) return;
        setTypesError(e?.message ?? 'โหลดประเภทเครื่องจักรไม่สำเร็จ');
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
        name: form.name.trim(),
        description: form.description.trim(),
        machineType: form.machineType,
        createdBy: user?.id,
      };

      const res = await fetch(`${process.env.API_URL}/machines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text().catch(() => '');
        alert(t || 'สร้างเครื่องจักรล้มเหลว');
        return;
      }

      const data = await res.json();
      alert(`สร้างเครื่องจักรสำเร็จ: ${data.name}`);
      setForm({ serialNo: '', name: '', description: '', machineType: '' });
    } catch (err) {
      console.error(err);
      alert('มีปัญหาเครือข่าย');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <PageHeader/>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto py-6 px-4">
        <MachineForm serialNo={null} />
      </div>
    </div>
  );
}

