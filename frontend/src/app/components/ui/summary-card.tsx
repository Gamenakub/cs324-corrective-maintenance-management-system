"use client";

import React from "react";

type StatusMap = Record<string, { label: string; color: string }>;

interface SummaryCardsProps<T> {
  data: T[];
  statusMap: StatusMap;
  showTotal?: boolean;
  /** field name for status, e.g. "status" or "machine_status" */
  statusKey?: keyof T;
}

export function SummaryCards<T>({
  data,
  statusMap,
  showTotal = true,
  statusKey = "status" as keyof T, // default key
}: SummaryCardsProps<T>) {
  const getStatusValue = (item: T) => {
    const value = item[statusKey];
    if (typeof value === "string") return value;
    return value?.toString?.() ?? "Unknown";
  };

  const countByStatus = (status: string) =>
    data.filter((item) => getStatusValue(item) === status).length;

  const validStatuses = Object.keys(statusMap).filter((s) => s !== "Unknown");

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

      {validStatuses.map((status) => {
        const { label, color } = statusMap[status];
        return (
          <div key={status} className={`p-6 rounded-xl border shadow ${color}`}>
            <h3 className="text-md font-bold text-gray-700 mb-2">{label}</h3>
            <p className="text-4xl font-extrabold">
              {countByStatus(status)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
