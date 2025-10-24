import { useState, useEffect } from "react";

export type MachineDetail = {
  machineId: number;
  serialNo: string;
  machineName: string;
  description: string;
  machineTypeId: number;
  machineType: string;
  machineStatus?: string;
};

export function useFetchMachineDetail(machineId?: string|number) {
  const [machine, setMachine] = useState<MachineDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!machineId) return;
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine/${machineId}`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();

        if (alive) {
          setMachine({
            machineId: data.machineId,
            serialNo: data.serialNo ?? "",
            machineName: data.machineName ?? "",
            description: data.description ?? "",
            machineTypeId: data.machineTypeId,
            machineType: data.machineType ?? "",
          });
        }
      } catch (err: any) {
        if (alive) setError(err.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [machineId]);

  return { machine, loading, error };
}
