'use client';

import { useEffect, useState } from "react";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import { UserStatus } from "@/app/enum/user-status.enum";
import type { User } from "@/app/dto/user.dto";

export interface RepairTaskDetail {
  repairTaskId: number;
  repairRequestId: number;
  technicianId: number;
  technicianName?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
  status: RepairRequestStatus | string;
}

export function useRepairTaskDetail(taskId?: string) {
  const [task, setTask] = useState<RepairTaskDetail | null>(null);
  const [technician, setTechnician] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) return;
    let alive = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch both the task and its assigned technician
        const [taskRes, techRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-task/${taskId}`, {
            credentials: "include",
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/user?role=MT`, {
            credentials: "include",
          }),
        ]);

        if (!taskRes.ok)
          throw new Error(`โหลดงานซ่อมไม่สำเร็จ (${taskRes.status})`);
        if (!techRes.ok)
          throw new Error(`โหลดรายชื่อช่างไม่สำเร็จ (${techRes.status})`);

        const [taskData, techData] = await Promise.all([
          taskRes.json(),
          techRes.json(),
        ]);

        if (!alive) return;

        const normalizedTask: RepairTaskDetail = {
          repairTaskId:
            taskData.repair_task_id ?? taskData.repairTaskId ?? Number(taskId),
          repairRequestId:
            taskData.repair_request_id ?? taskData.repairRequestId ?? null,
          technicianId:
            Number(taskData.technician_id ?? taskData.technicianId) || 0,
          description: taskData.description ?? "-",
          startTime: taskData.start_time ?? taskData.startTime ?? null,
          endTime: taskData.end_time ?? taskData.endTime ?? null,
          status:
            (taskData.status ??
              taskData.repair_status ??
              RepairRequestStatus.NEW) as RepairRequestStatus,
        };

        // Extract technicians from backend response
        const rawTechs = Array.isArray(techData.items)
          ? techData.items
          : Array.isArray(techData)
          ? techData
          : [];

        const matchedTech = rawTechs.find(
          (t: any) =>
            String(t.user_id) === String(normalizedTask.technicianId)
        );

        if (matchedTech) {
          setTechnician({
            userId: String(matchedTech.user_id),
            name: matchedTech.name,
            role: matchedTech.role,
            password: "",
            status: matchedTech.status ?? UserStatus.ACTIVE,
          });
          normalizedTask.technicianName = matchedTech.name;
        }

        setTask(normalizedTask);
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
  }, [taskId]);

  return { task, technician, loading, error };
}
