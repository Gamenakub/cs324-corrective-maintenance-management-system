import { MachineType } from "@/app/dto/machine-type.dto";
import { useState, useEffect } from "react";

export function useMachineTypeList() {
  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    async function fetchMachineTypes() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });
        
        if (!res.ok) {
          const t = await res.text().catch(() => "");
          throw new Error(t || `Fetch /machine-type failed with ${res.status}`);
        }

        const data = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];
        
        const mapped: MachineType[] = items.map((it: any) => ({
          machineTypeId: it.machineTypeId,
          machineType: it.machineType,
          description: it.description ?? "",
          parts: it.spareParts ?? [],
        }));
        console.log("Fetching machine types...", mapped);
        if (alive) setMachineTypes(mapped);
      } catch (e: any) {
        if (alive) setError(e?.message ?? "โหลดรายการประเภทเครื่องจักรไม่สำเร็จ");
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchMachineTypes();
    return () => {
      alive = false;
    };
  }, []);

  return { machineTypes, loading, error };
}
