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

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          const t = await res.text().catch(() => "");
          throw new Error(t || `Fetch failed: ${res.status}`);
        }

        const data: MachinesListResponse = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];

        if (alive) setMachines(items);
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
