export enum RepairTaskStatus {
  NEW = 'new',
  IN_PROGRESS = 'in progress',
  WAITING_FOR_PURCHASE = 'waiting for parts purchase',
  WAITING_FOR_APPROVE = 'waiting for spare parts request approval',
  WAITING_FOR_PART = 'waiting for spare parts',
  COMPLETE = 'completed'
}