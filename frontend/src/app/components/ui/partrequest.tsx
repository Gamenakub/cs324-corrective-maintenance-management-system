'use client';

import { PartItem } from '../ui/partitem';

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
  role: "maintenance manager" | "production manager" | "storage staff";
};

export function PartRequest({ requests, role }: Props) {
  return (
    <div className="max-w-4xl mx-auto py-4 space-y-4">
      <h2 className="font-bold text-lg mb-2">Spare Part Request</h2>
      {requests.map((r) => (
        <PartItem key={r.id} {...r} mode="request" role={role} />
      ))}
    </div>
  );
}
