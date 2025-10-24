'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import MachineForm from '@/app/components/forms/machine-manage';
import { PageHeader } from '@/app/components/ui/page-header';
import { useMachineTypeList } from '@/app/hooks/machine-types/useMachineTypeList';
import { useFetchMachineDetail } from '@/app/hooks/machines/useMachineDetail';
import { useUpdateMachine } from '@/app/hooks/machines/useUpdateMachine';
import { useDeactivateMachine } from '@/app/hooks/machines/useDeactiveMachine';

export default function EditMachinePage() {
  const { machineId } = useParams<{ machineId: string }>();

  const { machineTypes, loading: loadingTypes, error: typesError } = useMachineTypeList();
  const { machine, loading: loadingMachine, error: machineError } = useFetchMachineDetail(machineId);
  const { updateMachine, loading: updating, error: updateError, success } = useUpdateMachine();
  const { deactivateMachine, loading: deactivating, error: deactivateError } = useDeactivateMachine();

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

const handleSubmit = async () => {
  if (!machineId) return alert('ไม่พบ Machine ID');
  const selectedType = machineTypes.find((t) => t.machineType === form.machineType);
  if (!selectedType) return alert('กรุณาเลือกประเภทเครื่องจักร');

  const payload = {
    machineName: form.name,
    description: form.description,
    machineTypeId: selectedType.machineTypeId,
    status: form.status,
  };

  const ok = await updateMachine(Number(machineId), payload);
  if (ok) alert('บันทึกการแก้ไขสำเร็จ');
};

const handleDeactivate = async () => {
  if (!machineId) return alert('ไม่พบ Machine ID');
  if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการปิดการใช้งานเครื่องจักรนี้?')) return;

  try {
    const ok = await deactivateMachine(Number(machineId));

    if (ok) {
      alert('ปิดการใช้งานเครื่องจักรเรียบร้อยแล้ว');
      setForm((prev) => ({ ...prev, status: 'inactive' }));
    }
  } catch (error: any) {
    if (error.message) {
      alert(error.message);
    } else {
      alert('เกิดข้อผิดพลาดในการปิดการใช้งานเครื่องจักร');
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
              onDeactivate={() => handleDeactivate()}
              submitting={updating}
            />
          </>
        )}
      </div>
    </div>
  );
}
