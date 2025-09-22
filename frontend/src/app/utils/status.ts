// src/config/statusMap.ts

// 🔹 Purchase Status
export const purchaseStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Waiting for Approval", color: "bg-yellow-100 text-yellow-700" },
  2: { label: "Approved", color: "bg-green-100 text-green-700" },
  3: { label: "Rejected", color: "bg-red-100 text-red-700" },
  4: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  5: { label: "Done", color: "bg-purple-100 text-purple-700" },
};

// 🔹 Part Request Status
export const requestStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Approved", color: "bg-green-100 text-green-700" },
  2: { label: "Rejected", color: "bg-red-100 text-red-700" },
  3: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  4: { label: "Pending Receipt", color: "bg-indigo-100 text-indigo-700" },
  5: { label: "Done", color: "bg-purple-100 text-purple-700" },
};

// 🔹 Repair Request Status
export const repairStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Accepted", color: "bg-blue-100 text-blue-700" },
  2: { label: "Assigned", color: "bg-indigo-100 text-indigo-700" },
  3: { label: "In Progress", color: "bg-yellow-100 text-yellow-700" },
  4: { label: "Waiting for Approve", color: "bg-purple-100 text-purple-700" },
  5: { label: "Rework", color: "bg-red-100 text-red-700" },
  6: { label: "Closed", color: "bg-green-100 text-green-700" },
  999: { label: "Unknown", color: "bg-gray-300 text-gray-600" }, // fallback
};

// 🔹 Task Status (Technician workflow)
export const taskStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "In Progress", color: "bg-blue-100 text-blue-700" },
  2: { label: "Waiting for Approval", color: "bg-yellow-100 text-yellow-700" },
  3: { label: "Waiting for Spare Part", color: "bg-purple-100 text-purple-700" },
  4: { label: "Waiting for Purchase", color: "bg-red-100 text-red-700" },
  5: { label: "Closed", color: "bg-green-100 text-green-700" },
  6: { label: "Spare Part Ready", color: "bg-green-200 text-green-800" },
};

export const machineStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "Operational", color: "bg-green-100 text-green-700" },
  1: { label: "Under Maintenance", color: "bg-yellow-100 text-yellow-700" },
  2: { label: "Out of Service", color: "bg-red-100 text-red-700" },
  3: { label: "Inactive", color: "bg-gray-100 text-gray-700" },
};

export const technicianStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "Available", color: "bg-green-100 text-green-700" },
  1: { label: "Busy", color: "bg-yellow-100 text-yellow-700" },
  2: { label: "Unavailable", color: "bg-red-100 text-red-700" },
};
