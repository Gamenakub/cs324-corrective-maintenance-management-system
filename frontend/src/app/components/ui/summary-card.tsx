"use client";

import React from "react";

type StatusMap = Record<number, { label: string; color: string }>;

interface SummaryCardsProps<T extends { status: number }> {
  data: T[];
  statusMap: StatusMap;
  showTotal?: boolean;
}

export function SummaryCards<T extends { status: number }>({
  data,
  statusMap,
  showTotal = true,
}: SummaryCardsProps<T>) {
  const countByStatus = (status: number) =>
    data.filter((item) => item.status === status).length;

  const validStatuses = Object.keys(statusMap).filter((s) => s !== "999");

  return (
    <div
      className="grid gap-6 mb-6 px-6 pt-6"
      style={{
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      }}
    >
      {showTotal && (
        <div className="p-6 rounded-xl border bg-blue-50 shadow">
          <h3 className="text-md font-bold text-gray-700 mb-2">Total</h3>
          <p className="text-4xl font-extrabold">{data.length}</p>
        </div>
      )}

      {Object.entries(statusMap).map(([status, { label, color }]) =>
        status !== "999" && (
          <div
            key={status}
            className={`p-6 rounded-xl border shadow ${color}`}
          >
            <h3 className="text-md font-bold text-gray-700 mb-2">{label}</h3>
            <p className="text-4xl font-extrabold">
              {countByStatus(Number(status))}
            </p>
          </div>
        )
      )}
    </div>
  );
}
