export enum PurchaseRequestStatus {
  DRAFT = 'draft',
  WAITING_FOR_APPROVE = 'waiting_for_approve',
  APPROVE = 'approve',
  REJECT = 'reject',
  ORDERED = 'ordered',
  PARTIALLY_RECEIVED = 'partially_received',
  RECEIVED = 'received',
  CLOSED = 'closed',
}