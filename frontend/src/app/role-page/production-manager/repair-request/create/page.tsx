"use client";

import { useState } from "react";
import { DeleteOutline } from "@mui/icons-material";
import { Button } from "@/app/components/ui/button";
import { PageHeader } from "@/app/components/ui/page-header";
import { useAvailableMachineList } from "@/app/hooks/machines/useAvailableMachineList";
import { useCreateRepairRequest } from "@/app/hooks/repair-requests/useCreateRepairRequest";

export default function NewRequestPage() {
  const { machines, loading: loadingMachines } = useAvailableMachineList();
  const { createRepairRequest, loading: submitting } = useCreateRepairRequest();

  const [requests, setRequests] = useState<
    {
      machineId: number | null;
      serialNo: string;
      description: string;
      deadline: string;
    }[]
  >([{ machineId: null, serialNo: "", description: "", deadline: "" }]);

  const handleAdd = () =>
    setRequests((prev) => [
      ...prev,
      { machineId: null, serialNo: "", description: "", deadline: "" },
    ]);

  const handleRemove = (index: number) =>
    setRequests((prev) => prev.filter((_, i) => i !== index));

  const handleChange = (
    index: number,
    field: string,
    value: string | number | null
  ) =>
    setRequests((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: value } : r))
    );

  const handleSubmit = async () => {
    if (requests.some((r) => !r.machineId || !r.serialNo || !r.deadline)) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
    await createRepairRequest({
      requestedBy: "pm",
      requestTo: "mm",
      requests: requests.map((r) => ({
        machineId: r.machineId!,
        serialNo: r.serialNo,
        description: r.description,
        deadline: r.deadline,
      })),
    });
      alert("ส่งคำขอซ่อมบำรุงสำเร็จ!");
      setRequests([{ machineId: null, serialNo: "", description: "", deadline: "" }]);
    } catch (err: any) {
      alert(err.message || "เกิดข้อผิดพลาดในการส่งคำขอ");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />
      <div className="max-w-7xl mx-auto py-6 px-4 flex gap-6">
        {/* Left: Form */}
        <div className="flex-1 space-y-6">

          {requests.map((req, index) => (
            <div
              key={index}
              className="border border-gray-300 bg-white rounded-lg p-4 shadow-sm space-y-4 relative"
            >
              {requests.length > 1 && (
                <button
                  onClick={() => handleRemove(index)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                  type="button"
                >
                  <DeleteOutline />
                </button>
              )}

              <h2 className="text-lg font-medium">ส่วนที่ {index + 1}</h2>

              {/* Machine */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  เลือกเครื่องจักร
                </label>
                {loadingMachines ? (
                  <div className="text-gray-500 text-sm">กำลังโหลด...</div>
                ) : (
                  <select
                    value={req.serialNo}
                    onChange={(e) => {
                      const machine = machines.find(
                        (m) => m.serialNo === e.target.value
                      );
                      if (machine) {
                        handleChange(index, "machineId", machine.machineId);
                        console.log("machines list:", machines);

                        handleChange(index, "serialNo", machine.serialNo);
                      }
                    }}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-black bg-white"
                  >
                    <option value="">-- เลือกเครื่องจักร --</option>
                    {machines.map((m) => (
                      <option key={m.serialNo} value={m.serialNo}>
                        {m.machineName ?? "(ไม่มีชื่อ)"} ({m.serialNo})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  รายละเอียด
                </label>
                <textarea
                  value={req.description}
                  onChange={(e) =>
                    handleChange(index, "description", e.target.value)
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  กำหนดเสร็จ
                </label>
                <input
                  type="datetime-local"
                  value={req.deadline}
                  onChange={(e) => handleChange(index, "deadline", e.target.value)}
                  onKeyDown={(e) => e.preventDefault()}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  min={new Date().toISOString().slice(0, 16)}
                  max={new Date(new Date().setFullYear(new Date().getFullYear() + 30))
                    .toISOString()
                    .slice(0, 16)}
                />
              </div>
            </div>
          ))}

          {/* Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              className="bg-blue-200 hover:bg-blue-300 text-black font-medium"
              onClick={handleAdd}
              type="button"
            >
              + เพิ่มส่วนที่ต้องซ่อมบำรุง
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className={`px-6 py-2 ${
                submitting
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-green-200 hover:bg-green-300"
              } text-black font-medium rounded-lg transition`}
              type="button"
            >
              {submitting ? "กำลังส่ง..." : "ส่งคำขอทั้งหมด"}
            </Button>
          </div>
        </div>

          {/* Right: Preview */}
          <div className="w-1/2 max-h-[80vh] overflow-y-auto p-4 bg-gray-50 border rounded shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Preview คำขอ</h2>
            {requests.map((req, i) => (
              <div
                key={i}
                className="border border-gray-200 p-3 rounded bg-white mb-4"
              >
                <p>
                  <strong>เครื่องจักร:</strong>{" "}
                  {machines.find((m) => m.serialNo === req.serialNo)?.machineName ||
                    "-"}
                </p>
                <p>
                  <strong>รายละเอียด:</strong> {req.description || "-"}
                </p>
                <p>
                  <strong>กำหนดเสร็จ:</strong>{" "}
                  {req.deadline
                    ? new Date(req.deadline).toLocaleString()
                    : "-"}
                </p>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
}
