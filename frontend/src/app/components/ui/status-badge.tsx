"use client";

import React from "react";
import {
  sparePartPurchaseStatusMap,
  sparePartRequestStatusMap,
  repairRequestStatusMap,
  repairTaskStatusMap,
  userStatusMap,
  machineStatusMap,
} from "../../utils/status-map";

type MapType =
  | "purchase"
  | "request"
  | "repair"
  | "task"
  | "machine"
  | "technician";

const mapByType = {
  purchase: sparePartPurchaseStatusMap,
  request: sparePartRequestStatusMap,
  repair: repairRequestStatusMap,
  task: repairTaskStatusMap,
  machine: machineStatusMap,
  technician: userStatusMap,
};

interface StatusBadgeProps {
  type: MapType;
  status: string;
}

export function StatusBadge({ type, status }: StatusBadgeProps) {
  const normalizedStatus = status?.trim()?.toLowerCase() ?? "";

  const map = mapByType[type] as Record<string, { label: string; color: string }>;
  const statusData =
    map[normalizedStatus] ?? { label: "Unknown", color: "bg-gray-300 text-gray-600" };

  return (
    <span
      className={`inline-flex items-center justify-center px-2 text-sm font-bold rounded-lg shadow w-[140px] h-[32px] ${statusData.color}`}
    >
      {statusData.label}
    </span>
  );
}
