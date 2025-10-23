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

export function useAvailableMachineList() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function fetchMachines() {
      try {
        setLoading(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/machine`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) throw new Error(`โหลดข้อมูลเครื่องจักรล้มเหลว (${res.status})`);

        const data: MachinesListResponse = await res.json();
        const items = Array.isArray(data) ? data : data.items ?? [];

        // Normalize fields
        const normalized = items.map((m: any) => ({
          serialNo: m.serial_no ?? m.serialNo,
          machineName: m.machine_name ?? m.machineName,
          machineType: m.machine_type ?? m.machineType,
          description: m.description ?? "",
          machineStatus: m.machine_status ?? m.machineStatus,
          repairStatus: m.repair_status ?? m.repairStatus,
        }));

        const filtered = normalized.filter(
          (m) =>
            m.machineStatus?.toLowerCase() === "active" &&
            m.repairStatus?.toLowerCase().includes("available")
        );

        if (alive) setMachines(filtered);
      } catch (err) {
        console.error("Load machines failed:", err);
      } finally {
        if (alive) setLoading(false);
      }
    }

    fetchMachines();
    return () => {
      alive = false;
    };
  }, []);

  return { machines, loading };
}
