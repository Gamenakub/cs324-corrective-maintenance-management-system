import { SparePartPurchaseStatus } from "@/app/enum/spare-part-purchase-status.enum";
import { SparePartRequestStatus } from "@/app/enum/spare-part-request-status.enum";
import { RepairRequestStatus } from "@/app/enum/repair-request-status.enum";
import { RepairTaskStatus } from "@/app/enum/repair-task-status.enum";
import { MachineRepairStatus, MachineStatus } from "@/app/enum/machine-status.enum";
import { UserStatus } from "@/app/enum/user-status.enum";

// 🔹 Purchase Status
export const sparePartPurchaseStatusMap: Record<SparePartPurchaseStatus, { label: string; color: string }> = {
  [SparePartPurchaseStatus.NEW]: { label: "New", color: "bg-gray-100 text-gray-700" },
  [SparePartPurchaseStatus.WAITING_FOR_APPROVAL]: { label: "Waiting for Approval", color: "bg-purple-100 text-purple-700" },
  [SparePartPurchaseStatus.APPROVED]: { label: "Approved", color: "bg-green-100 text-green-700" },
  [SparePartPurchaseStatus.REJECTED]: { label: "Rejected", color: "bg-red-100 text-red-700" },
  [SparePartPurchaseStatus.IN_PROGRESS]: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  [SparePartPurchaseStatus.DONE]: { label: "Done", color: "bg-emerald-100 text-emerald-700" },
};

// 🔹 Part Request Status
export const sparePartRequestStatusMap: Record<SparePartRequestStatus, { label: string; color: string }> = {
  [SparePartRequestStatus.NEW]: { label: "New", color: "bg-gray-100 text-gray-700" },
  [SparePartRequestStatus.APPROVED]: { label: "Approved", color: "bg-green-100 text-green-700" },
  [SparePartRequestStatus.REJECTED]: { label: "Rejected", color: "bg-red-100 text-red-700" },
  [SparePartRequestStatus.IN_PROGRESS]: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  [SparePartRequestStatus.PENDING_RECEIPT]: { label: "Pending Receipt", color: "bg-fuchsia-100 text-fuchsia-700" },
  [SparePartRequestStatus.DONE]: { label: "Done", color: "bg-emerald-100 text-emerald-700" },
};

// 🔹 Repair Request Status
export const repairRequestStatusMap: Record<RepairRequestStatus, { label: string; color: string }> = {
  [RepairRequestStatus.NEW]: { label: "New", color: "bg-gray-100 text-gray-700" },
  [RepairRequestStatus.ACCEPTED]: { label: "Accepted", color: "bg-green-100 text-green-700" },
  [RepairRequestStatus.ASSIGNED]: { label: "Assigned", color: "bg-indigo-100 text-indigo-700" },
  [RepairRequestStatus.IN_PROGRESS]: { label: "In Progress", color: "bg-amber-100 text-amber-700" },
  [RepairRequestStatus.WAITING_FOR_APPROVAL]: { label: "Waiting for Approve", color: "bg-purple-100 text-purple-700" },
  [RepairRequestStatus.REWORK]: { label: "Rework", color: "bg-rose-100 text-rose-700" },
  [RepairRequestStatus.CLOSED]: { label: "Closed", color: "bg-emerald-100 text-emerald-700" },
};

// 🔹 Task Status (User workflow)
export const repairTaskStatusMap: Record<RepairTaskStatus, { label: string; color: string }> = {
  [RepairTaskStatus.NEW]: { label: "New", color: "bg-gray-100 text-gray-700" },
  [RepairTaskStatus.IN_PROGRESS]: { label: "In Progress", color: "bg-sky-100 text-sky-700" },
  [RepairTaskStatus.WAITING_FOR_APPROVAL]: { label: "Waiting for Approval", color: "bg-amber-100 text-amber-700" },
  [RepairTaskStatus.WAITING_FOR_SPARE_PARTS]: { label: "Waiting for Spare Part", color: "bg-amber-100 text-amber-700" },
  [RepairTaskStatus.WAITING_FOR_PARTS_PURCHASE]: { label: "Waiting for Purchase", color: "bg-amber-100 text-amber-700" },
  [RepairTaskStatus.CLOSED]: { label: "Closed", color: "bg-emerald-100 text-emerald-700" },
  [RepairTaskStatus.SPARE_READY]: { label: "Spare Part Ready", color: "bg-green-200 text-green-800" },
};

// 🔹 Machine Status
export const machineStatusMap: Record<MachineStatus, { label: string; color: string }> = {
  [MachineStatus.ACTIVE]: { label: "Active", color: "bg-green-100 text-green-700" },
  [MachineStatus.INACTIVE]: { label: "Inactive", color: "bg-gray-100 text-gray-700" },
};

export const machineRepairStatusMap: Record<MachineRepairStatus, { label: string; color: string }> = {
  [MachineRepairStatus.AVAILABLE]: { label: "Available for Repair", color: "bg-green-100 text-green-700" },
  [MachineRepairStatus.REPAIRING]: { label: "Repairing", color: "bg-amber-100 text-amber-700" },
  [MachineRepairStatus.BROKEN]: { label: "Broken", color: "bg-red-100 text-red-700" },
};

// 🔹 User Status
export const userStatusMap: Record<UserStatus, { label: string; color: string }> = {
  [UserStatus.ACTIVE]: { label: "Active", color: "bg-green-100 text-green-700" },
  [UserStatus.IN_WORK]: { label: "In Work", color: "bg-amber-100 text-amber-700" },
};
