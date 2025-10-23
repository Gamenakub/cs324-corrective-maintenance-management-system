'use client';

import { PageHeader } from '@/app/components/ui/page-header';
import { useCreateMachineType } from '@/app/hooks/machine-types/useCreateMachineType';
import { useSparePartList } from '@/app/hooks/spare-parts/useSparePartList';
import MachineTypeForm from '@/app/components/forms/machine-type-manage'; // ✅ new reusable component
import { useMachineTypeDetail } from '@/app/hooks/machine-types/useMachineTypeDetail';
import { useParams } from 'next/navigation';

export default function CreateMachineTypePage() {
  const { machineType } = useParams<{ machineType: string }>();

  const { form, handleChange, handleSubmit } = useCreateMachineType();
  const { availableParts, loadingParts, error: partsError } = useSparePartList();
  const { machineTypeDetail, loading, error: typesError } = useMachineTypeDetail(machineType);

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-4xl mx-auto py-6 px-4">
        <MachineTypeForm
          machineType={null} // ✅ this means "create mode"
          availableParts={availableParts}
          loadingParts={loadingParts}
          partsError={partsError}
          form={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
