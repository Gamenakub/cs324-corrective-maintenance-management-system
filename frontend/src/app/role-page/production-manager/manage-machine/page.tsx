'use client';

import { useState } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import MachineForm from '@/app/components/forms/machine-manage';
import { useMachineTypeList } from '@/app/hooks/machine-types/useMachineTypeList';
import { useCreateMachine } from '@/app/hooks/machines/useCreateMachine';

export default function CreateMachinePage() {
  const { machineTypes, loading, error } = useMachineTypeList();
  const { createMachine, loading: creating } = useCreateMachine();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '', // holds machine type name
  });

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.serialNo || !form.name || !form.description || !form.machineType) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    // ✅ Find selected machine type to get its ID
    const selectedType = machineTypes.find(
      (t) => t.machineType === form.machineType
    );

    if (!selectedType) {
      alert('ประเภทเครื่องจักรไม่ถูกต้อง');
      return;
    }

    // ✅ Build payload including machineTypeId
    const payload = {
      serialNo: form.serialNo.trim(),
      machineName: form.name.trim(),
      description: form.description.trim(),
      machineTypeId: selectedType.machineTypeId, // <-- important line
    };

    try {
      const success = await createMachine(payload);
      if (success) {
        alert(`สร้างเครื่องจักรสำเร็จ: ${payload.machineName}`);
        setForm({ serialNo: '', name: '', description: '', machineType: '' });
      }
    } catch (err: any) {
      alert(err.message || 'มีปัญหาในการสร้างเครื่องจักร');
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
          loadingTypes={loading}
          typesError={error}
          onChange={handleChange}
          onSubmit={handleSubmit}
          submitting={creating}
        />
      </div>
    </div>
  );
}
