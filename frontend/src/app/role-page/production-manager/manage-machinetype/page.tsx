'use client';

import { PageHeader } from '@/app/components/ui/page-header';
import { useCreateMachineType } from '@/app/hooks/machine-types/useCreateMachineType';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';
import MachineTypeForm from '@/app/components/forms/machine-type-manage'; // ✅ new reusable component

export default function CreateMachineTypePage() {
  const { form, handleChange, handleSubmit } = useCreateMachineType();
  const { availableParts, loadingParts, error } = useSparePartList();

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        <MachineTypeForm
          machineType={null} // ✅ this means "create mode"
          availableParts={availableParts}
          loadingParts={loadingParts}
          partsError={error}
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
