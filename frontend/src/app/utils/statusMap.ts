export type RequestStatus =
  | "New"
  | "Approved"
  | "In Progress"
  | "Pending Receipt"
  | "Done"
  | "Rejected";

export type PurchaseStatus =
  | "New"
  | "Waiting for Approval"
  | "Approved"
  | "In Progress"
  | "Done"
  | "Rejected";

export const requestTransitions: Record<RequestStatus, RequestStatus[]> = {
  New: ["Approved", "Rejected"],
  Approved: ["In Progress"],
  "In Progress": ["Pending Receipt"],
  "Pending Receipt": ["Done"],
  Done: [],
  Rejected: [],
};

export const purchaseTransitions: Record<PurchaseStatus, PurchaseStatus[]> = {
  New: ["Waiting for Approval"],
  "Waiting for Approval": ["Approved", "Rejected"],
  Approved: ["In Progress"],
  "In Progress": ["Done"],
  Done: [],
  Rejected: [],
};
