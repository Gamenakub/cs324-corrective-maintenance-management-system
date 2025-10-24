'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import MachineForm from '@/app/components/forms/machine-manage';
import { PageHeader } from '@/app/components/ui/page-header';
import { useMachineTypeList } from '@/app/hooks/machine-types/useMachineTypeList';
import { useFetchMachineDetail } from '@/app/hooks/machines/useMachineDetail';
import { useUpdateMachine } from '@/app/hooks/machines/useUpdateMachine';

export default function EditMachinePage() {
  const { machineId } = useParams<{ machineId: string }>();

  const { machineTypes, loading: loadingTypes, error: typesError } = useMachineTypeList();
  const { machine, loading: loadingMachine, error: machineError } = useFetchMachineDetail(machineId);
  const { updateMachine, loading: updating, error: updateError, success } = useUpdateMachine();

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
    status: 'active',
  });

  useEffect(() => {
    if (machine) {
      setForm({
        serialNo: machine.serialNo,
        name: machine.machineName,
        description: machine.description || '',
        machineType: machine.machineType,
        status: machine.machineStatus || 'active',
      });
    }
  }, [machine]);

  const handleChange = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (newStatus?: string) => {
    if (!machineId) {
      alert('ไม่พบ Machine ID ใน URL');
      return;
    }

    const selectedType = machineTypes.find(
      (t) => t.machineType === form.machineType
    );

    if (!selectedType) {
      alert('กรุณาเลือกประเภทเครื่องจักรที่ถูกต้อง');
      return;
    }

    // 🟡 Check if this is a deactivate action
    const isDeactivating = newStatus === 'inactive';

    if (isDeactivating) {
      const confirmDeactivate = confirm('คุณแน่ใจหรือไม่ว่าต้องการปิดการใช้งานเครื่องจักรนี้?');
      if (!confirmDeactivate) return;
    }

    const payload = {
      machineName: form.name,
      description: form.description,
      machineTypeId: selectedType.machineTypeId,
      status: isDeactivating ? 'inactive' : form.status,
    };

    const ok = await updateMachine(Number(machineId), payload);
    if (ok) {
      if (isDeactivating) {
        alert('ปิดการใช้งานเครื่องจักรเรียบร้อยแล้ว');
        setForm((prev) => ({ ...prev, status: 'inactive' }));
      } else {
        alert('บันทึกการแก้ไขสำเร็จ');
      }
    }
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
              serialNo={form.serialNo}
              machineTypes={machineTypes}
              form={form}
              loadingTypes={loadingTypes}
              typesError={typesError}
              onChange={handleChange}
              onSubmit={() => handleSubmit()}
              submitting={updating}
            />
          </>
        )}
      </div>
    </div>
  );
}
