import { StatusBadge } from "../components/ui/status-badge";

export type Column<T> = {
  key: keyof T | string; // field name in data OR custom renderer
  label: string;         // column header
  render?: (row: T) => React.ReactNode; // optional custom renderer
};

type PartItem =
  | { name?: string; qty?: number }                // รูปใหม่ใน mock
  | { partName?: string; quantity?: number };      // รูปเดิม/อื่น ๆ
  
const formatDate = (v: unknown) => {
  if (!v) return "-";
  const d = new Date(v as any);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString();
};


export type PartPurchaseRow = {
  id: string;
  requestDate: string;
  status: number;
  approvedBy?: string;
  taskNo: string;
  repairRequestId: string;
  requestedBy: string;
  operatedBy: string;
  parts: PartItem[];
};

export type PartRequestRow = {
  id: string;
  requestDate: string;
  status: number;
  approvedBy?: string;
  taskNo: string;
  repairRequestId: string;
  requestedBy: string;
  operatedBy: string;
  parts: PartItem[];
};

type MachineTypeRow = {
  id: string | number;
  typeName: string;
  partsNeeded: PartItem[]; // เปลี่ยนเป็นลิสต์ของ {partName, quantity}
};

// flexible renderer for parts
const renderPartsList = (parts: unknown) => {
  if (!parts) return "-";
  if (Array.isArray(parts)) {
    if (parts.length === 0) return "-";
    // support { name, qty } OR { partName, quantity } OR strings
    return parts
      .map((p: any) => {
        if (typeof p === "string") return `${p} x 1`;
        const name = p?.partName ?? p?.name ?? "-";
        const qty = p?.quantity ?? p?.qty ?? 1;
        return `${name} x ${qty}`;
      })
      .join(", ");
  }
  // single object fallback
  const p: any = parts;
  const name = p?.partName ?? p?.name ?? "-";
  const qty = p?.quantity ?? p?.qty ?? 1;
  return `${name} x ${qty}`;
};

export const tableConfigs: Record<string, Column<any>[]> = {
  repair: [
    { key: "id", label: "Repair ID" },
    { key: "machineId", label: "Machine" },
    { key: "description", label: "Description" },
    { key: "requestedBy", label: "Requested By" },
    { key: "deadline", label: "Deadline" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="repair" status={row.status} /> },
  ],
  task: [
    { key: "id", label: "Task ID" },
    { key: "title", label: "Task" },
    { key: "assignedTo", label: "Technician" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="task" status={row.status} /> },
  ],
  partRequest: [
    { key: "id", label: "Request ID" },
    { key: "requestDate", label: "Request Date", render: (row: PartRequestRow) => formatDate(row.requestDate) },
    { key: "taskNo", label: "Task No" },
    { key: "repairRequestId", label: "Repair Request" },
    { key: "requestedBy", label: "Requested By" },
    { key: "operatedBy", label: "Storage Staff" },
    {
      key: "approvedBy",
      label: "Approved By",
      render: (row: PartRequestRow) => row.approvedBy ?? "-",
    },
    {
      key: "parts",
      label: "Parts",
      render: (row: PartRequestRow) => renderPartsList(row.parts),
    },
    {
      key: "status",
      label: "Status",
      render: (row: PartRequestRow) => <StatusBadge type="request" status={row.status} />,
    },
  ],

  purchase: [
    { key: "id", label: "Request ID" },
    { key: "requestDate", label: "Request Date", render: (row: PartRequestRow) => formatDate(row.requestDate) },
    { key: "taskNo", label: "Task No" },
    { key: "repairRequestId", label: "Repair Request" },
    { key: "requestedBy", label: "Requested By" },
    { key: "operatedBy", label: "Storage Staff" },
    {
      key: "approvedBy",
      label: "Approved By",
      render: (row: PartPurchaseRow) => row.approvedBy ?? "-",
    },
    {
      key: "parts",
      label: "Parts",
      render: (row: PartPurchaseRow) => renderPartsList(row.parts),
    },
    {
      key: "status",
      label: "Status",
      render: (row: PartPurchaseRow) => <StatusBadge type="request" status={row.status} />,
    },
  ],

  machine: [
    { key: "serialNo", label: "Serial No" },
    { key: "machineName", label: "Machine Name" },
    { key: "machineType", label: "Type" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="machine" status={row.status} /> },
  ],
  machineType: [
    { key: "id", label: "ID" },
    { key: "typeName", label: "Machine Type" },
    {
      key: "partsNeeded",
      label: "Parts Needed",
      render: (row: MachineTypeRow) => renderPartsList(row.partsNeeded),
    },  
  ],
  technician: [
    { key: "id", label: "Tech ID" },
    { key: "name", label: "Name" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="technician" status={row.status} /> },
  ],
  parts: [
    { key: "id", label: "Part ID" },
    { key: "name", label: "Part Name" },
    { key: "quantity", label: "Quantity" },
  ],
};
