'use client';

import { useEffect, useState } from "react";
import type { User } from "@/app/dto/user.dto";
import { UserStatus } from "@/app/enum/user-status.enum";
import { RepairTask } from "@/app/dto/repair-task.dto";

export function useRepairTaskDetail(taskNo?: string) {
  const [task, setTask] = useState<RepairTask | null>(null);  
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskNo) return;
    let alive = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const [taskRes, techRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-task/${taskNo}`, {
            credentials: "include",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/user?role=MT`, {
            credentials: "include",
          }),
        ]);

        if (!taskRes.ok)
          throw new Error(`โหลดข้อมูลงานซ่อมไม่สำเร็จ (${taskRes.status})`);
        if (!techRes.ok)
          throw new Error(`โหลดรายชื่อช่างไม่สำเร็จ (${techRes.status})`);

        const [taskData, techData] = await Promise.all([
          taskRes.json(),
          techRes.json(),
        ]);

        if (!alive) return;

        // ✅ Set raw data directly (no normalization)
        setTask(taskData);

        // ✅ Extract technician list as-is
        const rawTechs = Array.isArray(techData.items)
          ? techData.items
          : Array.isArray(techData)
          ? techData
          : [];

        const filteredTechs: User[] = rawTechs
          .filter((t: any) => String(t.role).toUpperCase() === "MT")
          .map((t: any) => ({
            userId: String(t.user_id ?? t.userId),
            name: t.name ?? t.fullName ?? "-",
            role: t.role ?? "MT",
            password: "",
            status: t.status ?? UserStatus.ACTIVE,
          }));

        setTechnicians(filteredTechs);

        console.log("🧩 Raw task:", taskData);
      } catch (err: any) {
        if (!alive) return;
        setError(err.message || "ไม่สามารถโหลดข้อมูลงานซ่อมได้");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadData();
    return () => {
      alive = false;
    };
  }, [taskNo]);

  return { task, technicians, loading, error };
}
