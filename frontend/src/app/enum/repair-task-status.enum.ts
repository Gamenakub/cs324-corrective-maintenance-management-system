export enum RepairTaskStatus {
  NEW = "new",
  IN_PROGRESS = "in_progress",
  WAITING_FOR_APPROVAL = "waiting_for_approval",
  WAITING_FOR_SPARE_PARTS = "waiting_for_spare_part",
  WAITING_FOR_PARTS_PURCHASE = "waiting_for_parts_purchase",
  CLOSED = "closed",
  SPARE_READY = "spare_ready",
}