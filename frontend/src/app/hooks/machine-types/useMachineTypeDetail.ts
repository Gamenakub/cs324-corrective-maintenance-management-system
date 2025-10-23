import { useEffect, useState } from "react";
import { MachineType } from "@/app/dto/machine-type.dto";

export function useMachineTypeDetail(machineType: string | null) {
  const [machineTypeDetail, setMachineTypeDetail] = useState<MachineType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!machineType) return;

    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine-type/${machineType}`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(text || `โหลดข้อมูล machine type ล้มเหลว (${res.status})`);
        }

        const data = (await res.json()) as MachineType;
        if (alive) setMachineTypeDetail(data);
      } catch (err: any) {
        if (alive) setError(err.message || "ไม่สามารถโหลดข้อมูลได้");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [machineType]);

  return { machineTypeDetail, loading, error };
}
