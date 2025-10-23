'use client';

import { PageHeader } from '@/app/components/ui/page-header';
import MachineForm from '../../../components/forms/machine-manage';
import { useMachineTypeList } from '@/app/hooks/machine-types/useMachineTypeList';
import { useCreateMachine } from '@/app/hooks/machines/useCreateMachine';

export default function CreateMachinePage() {
  const { machineTypes, loading, error } = useMachineTypeList();
  const { form, handleChange, handleSubmit } = useCreateMachine();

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
        />
      </div>
    </div>
  );
}
