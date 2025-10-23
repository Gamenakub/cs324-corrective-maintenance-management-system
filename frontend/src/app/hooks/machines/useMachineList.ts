import { useState, useEffect } from "react";
import type { Machine } from "@/app/dto/machine.dto";

type MachinesListResponse =
  | Machine[]
  | {
      items: Machine[];
      total?: number;
      page?: number;
      pageSize?: number;
    };

export function useMachineList() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchMachines() {
      try {
        setLoading(true);
        setError(null);

        // ✅ Fetch both machine and machine type data
        const [machineres] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine`, {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }),

        ]);
        // ✅ Validate responses
        if (!machineres.ok) {
          const msg = !machineres.ok
            await machineres.text().catch(() => "");
          throw new Error(`โหลดข้อมูลเครื่องจักรไม่สำเร็จ: ${msg}`);
        }

        // ✅ Parse both responses
        const machineData: MachinesListResponse = await machineres.json();
        console.log("Fetched Machine Data:", machineData);
        const items = Array.isArray(machineData)
          ? machineData
          : machineData.items ?? [];

        if (alive) setMachines(items);
        console.log("Normalized Machine:", items);
      } catch (e: any) {
        if (alive) setError(e?.message ?? "โหลดข้อมูลเครื่องจักรไม่สำเร็จ");
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchMachines();
    return () => {
      alive = false;
    };
  }, []);

  return { machines, loading, error };
}
