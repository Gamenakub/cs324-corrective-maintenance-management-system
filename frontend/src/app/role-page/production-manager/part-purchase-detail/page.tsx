"use client";

import { PageHeader } from "@/app/components/ui/page-header";
import { PartItem } from "../../../components/ui/part-item";

type Part = { id: string; name: string; qty: number; };

type RequestData = {
  id: number;
  requestedBy: string;
  status: number;
  requestedDate: string;
  parts: Part[];
};

export default function PurchasePage() {
  const mockRequests: RequestData[] = [
    {
      id: 1,
      requestedBy: "John Smith",
      status: 0,
      requestedDate: "2024-03-01",
      parts: [
        { id: "p1", name: "Motor", qty: 2 },
        { id: "p2", name: "Belt", qty: 4 },
      ],
    },
    {
      id: 2,
      requestedBy: "Alice Johnson",
      status: 1,
      requestedDate: "2024-03-02",
      parts: [{ id: "p3", name: "Gear", qty: 1 }],
    },
  ];

  const mockPurchases: RequestData[] = [
    {
      id: 101,
      requestedBy: "Emily Carter",
      status: 0,
      requestedDate: "2024-03-01",
      parts: [
        { id: "p1", name: "Motor", qty: 2 },
        { id: "p2", name: "Belt", qty: 4 },
      ],
    },
    {
      id: 102,
      requestedBy: "Sophia Clark",
      status: 5,
      requestedDate: "2024-03-04",
      parts: [{ id: "p4", name: "Sensor", qty: 2 }],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <PageHeader/>
      <div className="flex gap-4 max-w-7xl mx-auto p-4">
        {/* Left: Requests */}
        <div className="flex-1 space-y-4">
          <h2 className="font-bold text-lg mb-2">Spare Part Requests</h2>
          {mockRequests.map((r) => (
            <PartItem key={r.id} {...r} mode="request" role="production manager" />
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
