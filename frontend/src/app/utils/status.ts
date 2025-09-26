// src/config/statusMap.ts

// 🎨 Color strategy (consistent across types)
// - New → Gray
// - Approved / Accepted / Available / Operational → Green
// - Rejected / Unavailable / Out of Service → Red
// - In Progress / Busy / Under Maintenance → Blue/Yellow
// - Waiting / Pending → Purple/Violet/Fuchsia
// - Done / Closed → Emerald/Teal
// - Assigned → Indigo
// - Rework → Rose
// - Unknown / Inactive → Neutral/Gray

// 🔹 Purchase Status
export const purchaseStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Waiting for Approval", color: "bg-purple-100 text-purple-700" },
  2: { label: "Approved", color: "bg-green-100 text-green-700" },
  3: { label: "Rejected", color: "bg-red-100 text-red-700" },
  4: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  5: { label: "Done", color: "bg-emerald-100 text-emerald-700" },
};

// 🔹 Part Request Status
export const requestStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Approved", color: "bg-green-100 text-green-700" },
  2: { label: "Rejected", color: "bg-red-100 text-red-700" },
  3: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  4: { label: "Pending Receipt", color: "bg-fuchsia-100 text-fuchsia-700" },
  5: { label: "Done", color: "bg-emerald-100 text-emerald-700" },
};

// 🔹 Repair Request Status
export const repairStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "Accepted", color: "bg-green-100 text-green-700" },
  2: { label: "Assigned", color: "bg-indigo-100 text-indigo-700" },
  3: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  4: { label: "Waiting for Approve", color: "bg-purple-100 text-purple-700" },
  5: { label: "Rework", color: "bg-rose-100 text-rose-700" },
  6: { label: "Closed", color: "bg-emerald-100 text-emerald-700" },
  999: { label: "Unknown", color: "bg-neutral-200 text-neutral-700" },
};

// 🔹 Task Status (Technician workflow)
export const taskStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "New", color: "bg-gray-100 text-gray-700" },
  1: { label: "In Progress", color: "bg-sky-100 text-sky-700" },
  2: { label: "Waiting for Approval", color: "bg-amber-100 text-amber-700" },
  3: { label: "Waiting for Spare Part", color: "bg-amber-100 text-amber-700" },
  4: { label: "Waiting for Purchase", color: "bg-amber-100 text-amber-700" },
  5: { label: "Closed", color: "bg-emerald-100 text-emerald-700" },
  6: { label: "Spare Part Ready", color: "bg-green-200 text-green-800" },
};

// 🔹 Machine Status
export const machineStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "Operational", color: "bg-green-100 text-green-700" },
  1: { label: "Under Maintenance", color: "bg-amber-100 text-amber-700" },
  2: { label: "Out of Service", color: "bg-rose-100 text-rose-700" },
  3: { label: "Inactive", color: "bg-gray-100 text-gray-700" },
};

// 🔹 Technician Status
export const technicianStatusMap: Record<number, { label: string; color: string }> = {
  0: { label: "Available", color: "bg-green-100 text-green-700" },
  1: { label: "Busy", color: "bg-amber-100 text-amber-700" },
  2: { label: "Unavailable", color: "bg-red-100 text-red-700" },
};
