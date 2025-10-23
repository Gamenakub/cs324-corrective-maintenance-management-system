'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/app/components/ui/page-header';
import { RequestDetail } from '../../../components/ui/request-detail';
import { RepairRequestStatus } from '@/app/enum/repair-request-status.enum';
import type { RepairRequest } from '@/app/dto/repair-request.dto';
import type { MachineReqList } from '@/app/dto/machine.dto';
import type { User } from '@/app/dto/user.dto';
import type { SparePart } from '@/app/dto/spare-part.dto';
import { UserStatus } from '@/app/enum/user-status.enum';

// ✅ Normalize helpers
function normalizeUser(u: any): User {
  return {
    user_id: String(u.user_id),
    name: u.name?.trim() ?? '',
    role: u.role,
    status: u.status ?? UserStatus.ACTIVE,
    password: '',
  };
}

function normalizePart(p: any): SparePart {
  return {
    partId: p.part_id ?? p.partId,
    partName: p.part_name ?? p.partName,
    unit: p.unit ?? '',
    quantity: p.quantity ?? 0,
    available: p.available ?? 0,
  };
}

export default function RequestDetailPage({
  searchParams,
}: {
  searchParams?: { requestId?: string };
}) {
  const [request, setRequest] = useState<RepairRequest | null>(null);
  const [machines, setMachines] = useState<MachineReqList[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestId = searchParams?.requestId ?? '1'; // fallback

  useEffect(() => {
    let alive = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        // ✅ Fetch request, technicians, and spare parts in parallel
        const [reqRes, techRes, partRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/repair-request/${requestId}`, {
            credentials: 'include',
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/user?role=MT`, {
            credentials: 'include',
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/spare-part`, {
            credentials: 'include',
          }),
        ]);

        if (!reqRes.ok) throw new Error(`โหลดคำขอซ่อมไม่สำเร็จ (${reqRes.status})`);
        if (!techRes.ok) throw new Error(`โหลดรายชื่อช่างไม่สำเร็จ (${techRes.status})`);
        if (!partRes.ok) throw new Error(`โหลดข้อมูลอะไหล่ไม่สำเร็จ (${partRes.status})`);

        const reqData = await reqRes.json();
        const techData = await techRes.json();
        const partData = await partRes.json();

        if (!alive) return;

        // ✅ Normalize & set data
        setRequest({
          repair_request_id: reqData.repair_request_id,
          requested_by: reqData.requested_by,
          request_to: reqData.request_to,
          status: reqData.status as RepairRequestStatus,
          request_date: new Date(reqData.request_date ?? Date.now()),
        });

        setMachines(reqData.machines ?? []);

        const rawTech = Array.isArray(techData) ? techData : techData.items ?? [];
        const filteredTechs = rawTech.map(normalizeUser).filter((t) => t.role === 'MT');
        setTechnicians(filteredTechs);

        const rawParts = Array.isArray(partData) ? partData : partData.items ?? [];
        setSpareParts(rawParts.map(normalizePart));
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? 'โหลดข้อมูลไม่สำเร็จ');
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadData();
    return () => {
      alive = false;
    };
  }, [requestId]);

  if (loading) return <div className="p-6">กำลังโหลดข้อมูล...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;
  if (!request) return <div className="p-6">ไม่พบคำขอซ่อม</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <PageHeader />

      <div className="max-w-6xl mx-auto p-6">
        <RequestDetail
          request={request}
          machines={machines}
          technicians={technicians}
          spareParts={spareParts}
          role="maintenance manager"
        />
      </div>
    </div>
  );
}
