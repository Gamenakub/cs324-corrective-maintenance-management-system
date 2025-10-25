export enum PurchaseRequestStatus {
  NEW = 'new',
  WAITING_FOR_APPROVAL = 'waiting for approval',
  APPROVE = 'approve',
  REJECT = 'reject',
  ORDERED = 'ordered',
  PARTIALLY_RECEIVED = 'partially received',
  RECEIVED = 'received',
  CLOSED = 'closed',
}