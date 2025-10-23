'use client';

import { useState } from 'react';

export function useCreateMachineType() {
  const [form, setForm] = useState({
    nameType: '',
    description: '',
    parts: [] as string[],
  });

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.nameType || form.parts.length === 0) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null,
        partIds: form.parts,
      };
      console.log('Submitting payload:', payload);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {  
        const t = await res.text().catch(() => '');
        throw new Error(t || `สร้างประเภทเครื่องจักรล้มเหลว (${res.status})`);
      }

      alert(`สร้างประเภทเครื่องจักรสำเร็จ: ${payload.machineType}`);
      setForm({ nameType: '', description: '', parts: [] });
    } catch (err: any) {
      alert(err.message || 'มีปัญหาเครือข่าย');
    }
  };

  return { form, setForm, handleChange, handleSubmit };
}
