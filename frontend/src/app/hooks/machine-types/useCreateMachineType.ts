'use client';

import { useState } from 'react';

export interface CreateMachineTypePayload {
  machineType: string;
  description?: string | null;
  partIds: string[];
}

export function useCreateMachineType() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createMachineType = async (payload: CreateMachineTypePayload) => {
    try {
<<<<<<< HEAD
      setLoading(true);
      setError(null);

=======
      const payload = {
        machineType: form.nameType.trim(),
        description: form.description.trim() || null,
        partIds: form.parts,
      };
      console.log('Submitting payload:', payload);
>>>>>>> e5329c3177bafc36972b86bc06201749e8f538ae
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

<<<<<<< HEAD
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `สร้างประเภทเครื่องจักรล้มเหลว (${res.status})`);
=======
      if (!res.ok) {  
        const t = await res.text().catch(() => '');
        throw new Error(t || `สร้างประเภทเครื่องจักรล้มเหลว (${res.status})`);
>>>>>>> e5329c3177bafc36972b86bc06201749e8f538ae
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดขณะสร้างประเภทเครื่องจักร');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createMachineType, loading, error };
}
