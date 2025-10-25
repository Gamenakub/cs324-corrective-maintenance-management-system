import { StatusBadge } from "../components/ui/status-badge";
import { RepairRequestStatus } from "../enum/repair-request-status.enum";
import { RepairTaskStatus } from "../enum/repair-task-status.enum";
import { SparePartPurchaseStatus } from "../enum/spare-part-purchase-status.enum";
import { SparePartRequestStatus } from "../enum/spare-part-request-status.enum";
import { UserStatus } from "../enum/user-status.enum";

export type Column<T> = {
  key: keyof T | string | number; // field name in data OR custom renderer
  label: string; // column header
  render?: (row: T) => React.ReactNode; // optional custom renderer
};

type PartItem = { partName?: string; quantity?: number };

const formatDate = (v: unknown) => {
  if (!v) return "-";
  const d = new Date(v as any);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString();
};

export type PartPurchaseRow = {
  id: number;
  requestDate: string;
  status: SparePartPurchaseStatus;
  approvedBy?: string;
  taskNo: number;
  repairRequestId: number;
  requestedBy: string | number;
  operatedBy?: string | number;
  parts: PartItem[];
};

export type PartRequestRow = {
  id: number;
  requestDate: string;
  status: SparePartRequestStatus;
  approvedBy?: string | number;
  taskNo: number;
  repairRequestId: number;
  requestedBy: string | number;
  operatedBy?: string | number;
  parts: PartItem[];
};

const normalizeStatus = <T extends Record<string, any>>(status: string, enumType: T): T[keyof T] => {
  if (!status) return Object.values(enumType)[0];
  const key = status.toUpperCase().replace(/\s+/g, "_");
  return enumType[key as keyof typeof enumType];
};
const renderPartsList = (parts: unknown) => {
  if (!Array.isArray(parts) || parts.length === 0)
    return <span className="text-gray-400 italic">No parts</span>;

  return (
    <div className="inline-block">
      <table className="text-sm">
        <tbody>
          {parts.map((p: any, i: number) => (
            <tr key={i}>
              <td className="pr-2 text-gray-800">
                {p?.partName ?? p?.name ?? `Part-${p?.partId ?? "?"}`}
              </td>
              <td className="text-right text-gray-700">
                × {p?.quantity ?? p?.qty ?? 1}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const tableConfigs: Record<string, Column<any>[]> = {
  repair: [
    { key: "id", label: "Repair ID" },
    { key: "requestedBy", label: "Requested By" },
    { key: "requestedTo", label: "Requested To" },
    { key: "requestDate", label: "Requested By" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="repair" status={normalizeStatus(row.status, RepairRequestStatus)} /> },
  ],
  task: [
    { key: "id", label: "Task ID" },
    { key: "machineName", label: "Machine" },
    { key: "description", label: "Description" },
    { key: "expectedDate", label: "DeadLine"},
    { key: "status", label: "Status", render: (row) => <StatusBadge type="task" status={normalizeStatus(row.status, RepairTaskStatus)} /> },
  ],
  partRequest: [
    { key: "id", label: "Request ID" },
    { key: "requestedBy", label: "Requested By" },
    {
      key: "parts",
      label: "Parts",
      render: (row: PartRequestRow) => renderPartsList(row.parts),
    },
    {
      key: "status",
      label: "Status",
      render: (row: PartRequestRow) => <StatusBadge type="request" status={normalizeStatus(row.status, SparePartRequestStatus)} />,
    },
  ],

  partPurchase: [
    { key: "id", label: "Request ID" },
    { key: "requestedBy", label: "Requested By" },
    {
      key: "parts",
      label: "Parts",
      render: (row: PartPurchaseRow) => renderPartsList(row.parts),
    },
    {
      key: "status",
      label: "Status",
      render: (row: PartPurchaseRow) => <StatusBadge type="purchase" status={normalizeStatus(row.status, SparePartPurchaseStatus)} />,
    },
  ],

machine: [
  { key: "id", label: "ID" },
  { key: "serialNo", label: "Serial No" },
  { key: "machineName", label: "Machine Name" },
  { key: "machineType", label: "Type" },
  { key: "description", label: "Description" },
  {
    key: "repairStatus",
    label: "Status",
    render: (row) => (
      <StatusBadge type="machine_rep" status={row.repairStatus} />
    ),
  },
],

  machineType: [
    { key: "id", label: "ID" },
    { key: "machineType", label: "Machine Type" },
    { key: "description", label: "Description" },
  ],
  technician: [
    { key: "id", label: "Tech ID" },
    { key: "name", label: "Name" },
    { key: "status", label: "Status", render: (row) => <StatusBadge type="technician" status={normalizeStatus(row.status, UserStatus)} /> },
  ],
  parts: [
    { key: "id", label: "Part ID" },
    { key: "partName", label: "Part Name" },
    { key: "quantity", label: "Quantity" },
    { key: "available", label: "Available" },
    { key: "unit", label: "Unit" },
  ],
};
