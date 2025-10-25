export enum PurchaseRequestStatus {
  NEW = 'new',
  WAITING_FOR_APPROVAL = 'waiting for approval',
  APPROVE = 'approved',
  REJECT = 'rejected',
  ORDERED = 'ordered',
  PARTIALLY_RECEIVED = 'partially received',
  RECEIVED = 'received',
  CLOSED = 'closed',
}