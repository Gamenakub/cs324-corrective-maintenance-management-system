'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { Add } from '@mui/icons-material';
import Link from 'next/link';

// ✅ Dummy part data
const dummyParts = [
  { id: 1, partId: 'P-001', name: 'มอเตอร์ไฟฟ้า', quantityStocked: 20, quantityAvailable: 15, unit: 'ชิ้น' },
  { id: 2, partId: 'P-002', name: 'สายพาน', quantityStocked: 10, quantityAvailable: 5, unit: 'เส้น' },
  { id: 3, partId: 'P-003', name: 'เฟือง', quantityStocked: 15, quantityAvailable: 0, unit: 'ชิ้น' },
  { id: 4, partId: 'P-004', name: 'ลูกปืน', quantityStocked: 25, quantityAvailable: 20, unit: 'ชิ้น' },
  { id: 5, partId: 'P-005', name: 'ใบพัด', quantityStocked: 8, quantityAvailable: 2, unit: 'ชิ้น' },
  { id: 6, partId: 'P-006', name: 'เพลาขับ', quantityStocked: 15, quantityAvailable: 10, unit: 'ชิ้น' },
  { id: 7, partId: 'P-007', name: 'เซ็นเซอร์ความร้อน', quantityStocked: 5, quantityAvailable: 0, unit: 'ชิ้น' },
  { id: 8, partId: 'P-008', name: 'สวิตช์', quantityStocked: 30, quantityAvailable: 30, unit: 'ชิ้น' },
  { id: 9, partId: 'P-009', name: 'สายไฟ', quantityStocked: 12, quantityAvailable: 3, unit: 'เมตร' },
  { id: 10, partId: 'P-010', name: 'แบริ่ง', quantityStocked: 18, quantityAvailable: 0, unit: 'ชิ้น' },
];

type Part = typeof dummyParts[number];

export default function PartDashboard() {
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setParts(dummyParts);
      setLoading(false);
    }, 500);
  }, []);

  const getStatus = (part: Part) => {
    if (part.quantityAvailable === 0) return 'Out of Stock';
    if (part.quantityAvailable < part.quantityStocked / 2) return 'Low Stock';
    return 'Available';
  };

  const countByStatus = (status: 'Available' | 'Low Stock' | 'Out of Stock') =>
    parts.filter(p => getStatus(p) === status).length;

  return (
    <div className="min-h-screen flex relative">
      <main className="flex-1">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <div className="flex justify-between items-center">
            <h1 className="text-4xl font-bold">
              หัวหน้าฝ่ายคลัง
              <span className="pt-1 ml-2 text-4xl font-normal">/ รายการอะไหล่</span>
            </h1>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-4 px-4 pt-4">
          <div className="bg-blue-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Total Parts</h3>
            <p className="text-2xl font-bold">{parts.length}</p>
          </div>
          <div className="bg-yellow-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Low Stock</h3>
            <p className="text-2xl font-bold">{countByStatus('Low Stock')}</p>
          </div>
          <div className="bg-green-200 p-4 rounded-lg text-center shadow-md">
            <h3 className="text-sm text-gray-500">Available</h3>
            <p className="text-2xl font-bold">{countByStatus('Available')}</p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto border rounded-lg mr-4 ml-4">
          {loading ? (
            <p className="p-4 text-center text-gray-500">Loading...</p>
          ) : (
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="text-left p-3 font-semibold">Part ID</th>
                  <th className="text-left p-3 font-semibold">Name</th>
                  <th className="text-left p-3 font-semibold">Quantity Stocked</th>
                  <th className="text-left p-3 font-semibold">Quantity Available</th>
                  <th className="text-left p-3 font-semibold">Unit</th>
                  <th className="text-left p-3 font-semibold">Status</th>
                  <th className="text-left p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="p-3">{p.partId}</td>
                    <td className="p-3">{p.name}</td>
                    <td className="p-3">{p.quantityStocked}</td>
                    <td className="p-3">{p.quantityAvailable}</td>
                    <td className="p-3">{p.unit}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          getStatus(p) === 'Available'
                            ? 'bg-green-100 text-green-600'
                            : getStatus(p) === 'Low Stock'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {getStatus(p)}
                      </span>
                    </td>
                    <td className="p-3">
                      <Link href={`/role-page/storage/part-detail?partId=${p.id}`}>
                        <Button className="text-white bg-blue-400 hover:bg-blue-500">ดูรายละเอียด</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

    {/* Floating Action Button */}
        <div className="fixed bottom-8 right-8">
            <Link href="/role-page/storage/manage-part">
                <button
                className="flex items-center justify-center bg-green-400 hover:bg-green-500 text-white w-14 h-14 rounded-full shadow-lg p-0"
                style={{ minWidth: '0' }}
                >
                <Add className="w-6 h-6" />
                </button>
            </Link>
        </div>
    </div>
  );
}
