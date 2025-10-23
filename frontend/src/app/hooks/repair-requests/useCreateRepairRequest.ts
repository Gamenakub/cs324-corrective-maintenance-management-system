import { useState } from "react";
import { useAuth } from "@/app/context/AuthContext";

interface RepairRequestForm {
  machine: string;
  description: string;
  deadline: string;
}

export function useCreateRepairRequest() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<RepairRequestForm[]>([
    { machine: "", description: "", deadline: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = () =>
    setRequests((prev) => [...prev, { machine: "", description: "", deadline: "" }]);

  const handleChange = (index: number, field: string, value: string) => {
    const updated = [...requests];
    (updated[index] as any)[field] = value;
    setRequests(updated);
  };

  const handleRemove = (index: number) => {
    if (requests.length === 1) return;
    setRequests((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const hasEmpty = requests.some(
      (r) => !r.machine || !r.description.trim() || !r.deadline
    );
    if (hasEmpty) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วนทุกคำขอ");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        requests: requests.map((r) => ({
          serialNo: r.machine,
          description: r.description.trim(),
          deadline: new Date(r.deadline).toISOString(),
          requestedBy: user?.id ?? "pm",
          requestTo: "mm",
        })),
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/repair-request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `ส่งคำขอล้มเหลว (${res.status})`);
      }

      const data = await res.json();
      alert(`สร้างคำขอสำเร็จ ${data.items?.length ?? 0} รายการ`);

      setRequests([{ machine: "", description: "", deadline: "" }]);
    } catch (err: any) {
      console.error("Submit failed:", err);
      alert(err.message || "เกิดข้อผิดพลาดขณะส่งข้อมูล");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    requests,
    submitting,
    handleAdd,
    handleChange,
    handleRemove,
    handleSubmit,
  };
}
