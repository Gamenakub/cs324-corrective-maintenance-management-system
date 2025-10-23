import { useState, useEffect } from "react";

export type MachineDetail = {
  serialNo: string;
  machineName: string;
  description: string;
  machineType: string;
};

export function useFetchMachineDetail(serialNo?: string) {
  const [machine, setMachine] = useState<MachineDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!serialNo) return;
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine/detail/${serialNo}`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();

        if (alive) {
          setMachine({
            serialNo: data.serialNo ?? serialNo,
            machineName: data.machineName ?? "",
            description: data.description ?? "",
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
  }, [serialNo]);

  return { machine, loading, error };
}
