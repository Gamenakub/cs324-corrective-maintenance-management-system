"use client";

import { useState } from "react";
import type { RepairRequest } from "@/app/dto/repair-request.dto";

interface CreateRepairRequestPayload {
  requestedBy: string;
  requestTo: string;
  requests: {
    machineId: number;
    serialNo: string;
    description: string;
    deadline: string;
  }[];
}

export function useCreateRepairRequest() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RepairRequest[] | null>(null);

  const createRepairRequest = async (payload: CreateRepairRequestPayload) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/repair-request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Create failed (${res.status})`);
      }

      const data = (await res.json()) as RepairRequest[];
      setResult(data);
      return data;
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการสร้างคำขอซ่อมบำรุง");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createRepairRequest, loading, error, result };
}
