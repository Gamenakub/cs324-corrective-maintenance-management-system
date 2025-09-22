"use client";

import React from "react";
import {
  purchaseStatusMap,
  requestStatusMap,
  repairStatusMap,
  taskStatusMap,
  machineStatusMap,
  technicianStatusMap
} from "../../utils/status";

type MapType = "purchase" | "request" | "repair" | "task" | "machine" | "technician";

const mapByType = {
  purchase: purchaseStatusMap,
  request: requestStatusMap,
  repair: repairStatusMap,
  task: taskStatusMap,
  machine: machineStatusMap,
  technician: technicianStatusMap
};

interface StatusBadgeProps {
  type: MapType;
  status: number;
}

export function StatusBadge({ type, status }: StatusBadgeProps) {
  const map = mapByType[type];
  const statusData =
    map[status] ?? { label: "Unknown", color: "bg-gray-300 text-gray-600" };

  return (
    <span
      className={`inline-flex items-center justify-center px-2 text-sm font-medium rounded-lg shadow w-[140px] h-[32px] ${statusData.color}`}
    >
      {statusData.label}
    </span>
  );
}
