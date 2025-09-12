'use client';

import { PartItem } from './PartItem';

type Part = {
  id: string;
  name: string;
  qty: number;
};

type RequestData = {
  id: number;
  requestedBy: string;
  status: "New" | "Approved" | "Rejected" | "Waiting for Approval" | "Done";
  requestedDate: string;
  parts: Part[];
};

type Props = {
  requests: RequestData[];
  purchases: RequestData[];
  role: "maintenance manager" | "production manager" | "storage staff";
};

export function PurchasePage({ requests, purchases, role }: Props) {
  return (
    <div className="flex gap-4 max-w-7xl mx-auto py-4">
      {/* Left: Spare Part Request */}
      <div className="flex-1 space-y-4">
        <h2 className="font-bold text-lg mb-2">Spare Part Request</h2>
        {requests.map((r) => (
          <PartItem key={r.id} {...r} mode="request" role={role} />
        ))}
      </div>

      {/* Right: Spare Part Purchase */}
      <div className="flex-1 space-y-4">
        <h2 className="font-bold text-lg mb-2">Spare Part Purchase</h2>
        {purchases.map((p) => (
          <PartItem key={p.id} {...p} mode="purchase" role={role} />
        ))}
      </div>
    </div>
  );
}
