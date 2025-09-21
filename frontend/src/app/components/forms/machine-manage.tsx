'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';

type MachineType = { machineType: string; description: string; status: string };
type MachineDetail = {
  serialNo: string;
  machineName: string;
  machineType: string;
  description: string | null;
  machineStatus: string;
  repairStatus: string;
};

export default function MachineForm({ serialNo }: { serialNo: string | null }) {
  const { user } = useAuth();
  const isEdit = useMemo(() => !!serialNo, [serialNo]);

  const [form, setForm] = useState({
    serialNo: '',
    name: '',
    description: '',
    machineType: '',
  });

  const [machineTypes, setMachineTypes] = useState<MachineType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [typesError, setTypesError] = useState<string | null>(null);

  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // โหลดประเภท
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoadingTypes(true);
        setTypesError(null);
        const res = await fetch(`${process.env.API_URL}/machine-types`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error(await res.text().catch(() => `Fetch failed: ${res.status}`));
        const data = (await res.json()) as { items: MachineType[] };
        if (!alive) return;
        setMachineTypes(data.items);
      } catch (e: any) {
        if (!alive) return;
        setTypesError(e?.message ?? 'โหลดประเภทเครื่องจักรไม่สำเร็จ');
      } finally {
        if (alive) setLoadingTypes(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // โหลดรายละเอียดถ้าแก้ไข
  useEffect(() => {
    if (!isEdit) {
      setForm({ serialNo: '', name: '', description: '', machineType: '' });
      setDetailError(null);
      setLoadingDetail(false);
      return;
    }
    let alive = true;
    (async () => {
      try {
        setLoadingDetail(true);
        setDetailError(null);
        const res = await fetch(`${process.env.API_URL}/machines/detail?serialNo=${encodeURIComponent(serialNo!)}`, {
          method: 'GET',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) throw new Error(await res.text().catch(() => `Fetch failed: ${res.status}`));
        const data = (await res.json()) as MachineDetail;
        if (!alive) return;
        setForm({
          serialNo: data.serialNo,
          name: data.machineName ?? '',
          description: data.description ?? '',
          machineType: data.machineType ?? '',
        });
      } catch (e: any) {
        if (!alive) return;
        setDetailError(e?.message ?? 'ไม่พบข้อมูลเครื่องจักร');
      } finally {
        if (alive) setLoadingDetail(false);
      }
    })();
    return () => { alive = false; };
  }, [isEdit, serialNo]);

  const handleChange = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.serialNo || !form.name || !form.description || !form.machineType) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    try {
      const basePayload = {
        serialNo: form.serialNo.trim(),
        machineName: form.name.trim(),
        description: form.description.trim(),
        machineType: form.machineType,
      };

      let res: Response;
      if (isEdit) {
        res = await fetch(`${process.env.API_URL}/machines/update?serialNo=${encodeURIComponent(form.serialNo)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(basePayload),
        });
      } else {
        res = await fetch(`${process.env.API_URL}/machines`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ...basePayload, createdBy: user?.id }),
        });
      }

      if (!res.ok) {
        const t = await res.text().catch(() => '');
        alert(t || (isEdit ? 'แก้ไขเครื่องจักรล้มเหลว' : 'สร้างเครื่องจักรล้มเหลว'));
        return;
      }

      const data = (await res.json()) as MachineDetail;
      alert(isEdit
        ? `แก้ไขสำเร็จ: ${data.serialNo} (${data.machineName})`
        : `สร้างเครื่องจักรสำเร็จ: ${data.serialNo} (${data.machineName})`,
      );

      if (!isEdit) setForm({ serialNo: '', name: '', description: '', machineType: '' });
    } catch (err) {
      console.error(err);
      alert('มีปัญหาเครือข่าย');
    }
  };

  const pageTitle = isEdit ? `แก้ไขเครื่องจักร / ${form.serialNo || serialNo}` : 'สร้างเครื่องจักร';
  const submitLabel = isEdit ? 'บันทึกการแก้ไข' : 'บันทึกเครื่องจักร';

  return (
    <div className="border border-gray-300 bg-white rounded-lg p-6 shadow-sm space-y-4">
      {isEdit && (loadingDetail || detailError) && (
        <div className="mb-2">
          {loadingDetail && <p className="text-sm text-gray-600">กำลังโหลดข้อมูลเครื่องจักร...</p>}
          {detailError && <p className="text-sm text-red-600">{detailError}</p>}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Serial No</label>
        <input
          type="text"
          value={form.serialNo}
          onChange={(e) => handleChange('serialNo', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          disabled={isEdit}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">ชื่อเครื่องจักร</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">รายละเอียด</label>
        <textarea
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
          className="w-full border border-gray-300 rounded px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">ประเภทเครื่องจักร</label>
        <select
          value={form.machineType}
          onChange={(e) => handleChange('machineType', e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2"
          disabled={loadingTypes || !!typesError}
        >
          <option value="">
            {loadingTypes ? 'กำลังโหลด...' : typesError ? 'โหลดไม่สำเร็จ' : '-- เลือกประเภท --'}
          </option>
          {!loadingTypes && !typesError && machineTypes.map((t) => (
            <option key={t.machineType} value={t.machineType}>{t.machineType}</option>
          ))}
        </select>
        {typesError && <p className="text-sm text-red-600 mt-1">{typesError}</p>}
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          className="px-6 py-2 bg-green-200 hover:bg-green-300 text-black font-medium rounded-lg transition"
          type="button"
          disabled={loadingTypes || !!typesError || (isEdit && loadingDetail)}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
