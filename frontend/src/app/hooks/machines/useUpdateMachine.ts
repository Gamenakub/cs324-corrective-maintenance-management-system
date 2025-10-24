import { useState } from "react";

export type UpdateMachinePayload = {
  // serialNo: string;
  machineName: string;
  description: string;
  machineTypeId: number;
  status: string;
};

export function useUpdateMachine() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function updateMachine(machineId: number, payload: UpdateMachinePayload) {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine/${machineId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Update failed (${res.status})`);
      }

      setSuccess(true);
      return true;
    } catch (err: any) {
      setError(err.message || "บันทึกข้อมูลไม่สำเร็จ");
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { updateMachine, loading, error, success };
}
