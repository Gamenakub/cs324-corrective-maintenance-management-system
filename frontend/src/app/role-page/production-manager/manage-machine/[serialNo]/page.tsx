import MachineForm from '../../../../components/forms/machine-manage';

export default function Page({ params }: { params: { serialNo: string } }) {
  const { serialNo } = params;
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="sticky top-0 z-10 pb-4 pt-4 px-4 bg-white shadow-sm">
        <h1 className="text-4xl font-bold">
          หัวหน้าฝ่ายผลิต <span className="pt-1 ml-2 text-4xl font-normal">/ แก้ไขเครื่องจักร / {serialNo}</span>
        </h1>
      </div>
      <div className="max-w-3xl mx-auto py-6 px-4">
        <MachineForm serialNo={serialNo} />
      </div>
    </div>
  );
}
