"use client";

import { PartItem } from "../../../components/ui/partitem";

type Part = { id: string; name: string; qty: number; };

type RequestData = {
  id: number;
  requestedBy: string;
  status: "New" | "Waiting for Approval" | "Approved" | "Rejected" | "Done";
  requestedDate: string;
  parts: Part[];
};

export default function PurchasePage() {
  const mockRequests: RequestData[] = [
    {
      id: 1,
      requestedBy: "John Smith",
      status: "New",
      requestedDate: "2024-03-01",
      parts: [
        { id: "p1", name: "Motor", qty: 2 },
        { id: "p2", name: "Belt", qty: 4 },
      ],
    },
    {
      id: 2,
      requestedBy: "Alice Johnson",
      status: "Approved",
      requestedDate: "2024-03-02",
      parts: [{ id: "p3", name: "Gear", qty: 1 }],
    },
  ];

  const mockPurchases: RequestData[] = [
    {
      id: 101,
      requestedBy: "Emily Carter",
      status: "Waiting for Approval",
      requestedDate: "2024-03-01",
      parts: [
        { id: "p1", name: "Motor", qty: 2 },
        { id: "p2", name: "Belt", qty: 4 },
      ],
    },
    {
      id: 102,
      requestedBy: "Sophia Clark",
      status: "Done",
      requestedDate: "2024-03-04",
      parts: [{ id: "p4", name: "Sensor", qty: 2 }],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-10 pb-4 pt-4 bg-white pr-4 pl-4 shadow-sm">
          <h1 className="text-4xl font-bold">
            หัวหน้าฝ่ายผลิต
            <span className="pt-1 ml-2 text-4xl font-normal">/ คำขอซื้ออะไหล่</span>
          </h1>
        </div>
      <div className="flex gap-4 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
          {mockRequests.map((r) => (
            <PartItem key={r.id} {...r} mode="request" role="maintenance manager" />
          ))}
        </div>

        {/* Right: Purchases */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Purchases</h2>
          {mockPurchases.map((p) => (
            <PartItem key={p.id} {...p} mode="purchase" role="production manager" />
          ))}
        </div>
      </div>
    </div>
  );
}
