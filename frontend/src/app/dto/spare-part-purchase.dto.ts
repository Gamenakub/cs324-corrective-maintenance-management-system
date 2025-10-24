export interface PurchaseRequestItem {
  partId: number;
  quantity: number;
}

export interface PurchaseRequest {
  purchaseRequestId: string;
  status: string;
  taskNo: number | null;
  repairRequestId: number | null;
  items: PurchaseRequestItem[];
}