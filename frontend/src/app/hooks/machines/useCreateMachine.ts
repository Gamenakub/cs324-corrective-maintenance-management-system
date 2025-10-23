'use client';

import { useState } from 'react';

export function useCreateMachine() {
  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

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

  return { form, handleChange, handleSubmit };
}
