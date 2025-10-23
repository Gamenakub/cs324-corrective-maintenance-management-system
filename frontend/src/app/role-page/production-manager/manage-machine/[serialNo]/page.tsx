'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import MachineForm from '@/app/components/forms/machine-manage';
import { PageHeader } from '@/app/components/ui/page-header';
import { useMachineTypeList } from '@/app/hooks/machine-types/useMachineTypeList';
import { useFetchMachineDetail } from '@/app/hooks/machines/useMachineDetail';
import { useUpdateMachine } from '@/app/hooks/machines/useUpdateMachine';

export default function EditMachinePage() {
  const { serialNo } = useParams<{ serialNo: string }>();

  const { machineTypes, loading: loadingTypes, error: typesError } = useMachineTypeList();
  const { machine, loading: loadingMachine, error: machineError } = useFetchMachineDetail(serialNo);
  const { updateMachine, loading: updating, error: updateError, success } = useUpdateMachine();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  useEffect(() => {
    if (machine) {
      setForm({
        serialNo: machine.serialNo,
        name: machine.machineName,
        description: machine.description || '',
        machineType: machine.machineType,
      });
    }
  }, [machine]);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!serialNo) {
      alert('ไม่พบ Serial No ใน URL');
      return;
    }

    const payload = {
      // serialNo: form.serialNo,
      machineName: form.name,
      description: form.description,
      machineType: form.machineType,
    };

    const ok = await updateMachine(serialNo, payload);
    if (ok) alert('บันทึกการแก้ไขสำเร็จ');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-3xl mx-auto py-6 px-4">
        {loadingMachine && (
          <div className="p-4 bg-white border">กำลังโหลดข้อมูลเครื่องจักร...</div>
        )}
        {machineError && (
          <div className="p-4 bg-red-50 border text-red-700">{machineError}</div>
        )}

        {!loadingMachine && !machineError && machine && (
          <>
            {updateError && (
              <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
                {updateError}
              </div>
            )}
            {success && (
              <div className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-green-700">
                บันทึกสำเร็จแล้ว
              </div>
            )}
            <MachineForm
              serialNo={serialNo}
              machineTypes={machineTypes}
              form={form}
              loadingTypes={loadingTypes}
              typesError={typesError}
              onChange={handleChange}
              onSubmit={handleSubmit}
              submitting={updating}
            />
          </>
        )}
      </div>
    </div>
  );
}
