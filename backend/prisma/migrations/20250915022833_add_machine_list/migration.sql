-- DropForeignKey
ALTER TABLE `Comment` DROP FOREIGN KEY `Comment_repair_request_id_serial_no_fkey`;

-- DropForeignKey
ALTER TABLE `MachineReqList` DROP FOREIGN KEY `MachineReqList_repair_request_id_fkey`;

-- DropForeignKey
ALTER TABLE `MachineTaskList` DROP FOREIGN KEY `MachineTaskList_repair_request_id_fkey`;

-- DropForeignKey
ALTER TABLE `MachineTaskList` DROP FOREIGN KEY `MachineTaskList_task_no_fkey`;

-- DropForeignKey
ALTER TABLE `PurchaseRequest` DROP FOREIGN KEY `PurchaseRequest_repair_request_id_fkey`;

-- DropForeignKey
ALTER TABLE `PurchaseRequest` DROP FOREIGN KEY `PurchaseRequest_task_no_fkey`;

-- DropForeignKey
ALTER TABLE `PurchaseRequestList` DROP FOREIGN KEY `PurchaseRequestList_purchase_req_id_fkey`;

-- DropForeignKey
ALTER TABLE `RepairTask` DROP FOREIGN KEY `RepairTask_repair_request_id_fkey`;

-- DropForeignKey
ALTER TABLE `SparePartRequest` DROP FOREIGN KEY `SparePartRequest_repair_request_id_fkey`;

-- DropForeignKey
ALTER TABLE `SparePartRequest` DROP FOREIGN KEY `SparePartRequest_task_no_fkey`;

-- DropForeignKey
ALTER TABLE `SparePartRequestList` DROP FOREIGN KEY `SparePartRequestList_spare_part_request_id_fkey`;

-- DropIndex
DROP INDEX `Comment_repair_request_id_serial_no_fkey` ON `Comment`;

-- DropIndex
DROP INDEX `MachineTaskList_repair_request_id_fkey` ON `MachineTaskList`;

-- DropIndex
DROP INDEX `PurchaseRequest_repair_request_id_fkey` ON `PurchaseRequest`;

-- DropIndex
DROP INDEX `PurchaseRequest_task_no_fkey` ON `PurchaseRequest`;

-- DropIndex
DROP INDEX `PurchaseRequestList_purchase_req_id_fkey` ON `PurchaseRequestList`;

-- DropIndex
DROP INDEX `RepairTask_repair_request_id_fkey` ON `RepairTask`;

-- DropIndex
DROP INDEX `SparePartRequest_repair_request_id_fkey` ON `SparePartRequest`;

-- DropIndex
DROP INDEX `SparePartRequest_task_no_fkey` ON `SparePartRequest`;

-- DropIndex
DROP INDEX `SparePartRequestList_spare_part_request_id_fkey` ON `SparePartRequestList`;

-- AddForeignKey
ALTER TABLE `RepairTask` ADD CONSTRAINT `RepairTask_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineReqList` ADD CONSTRAINT `MachineReqList_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineTaskList` ADD CONSTRAINT `MachineTaskList_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineTaskList` ADD CONSTRAINT `MachineTaskList_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Comment` ADD CONSTRAINT `Comment_repair_request_id_serial_no_fkey` FOREIGN KEY (`repair_request_id`, `serial_no`) REFERENCES `MachineReqList`(`repair_request_id`, `serial_no`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequestList` ADD CONSTRAINT `SparePartRequestList_spare_part_request_id_fkey` FOREIGN KEY (`spare_part_request_id`) REFERENCES `SparePartRequest`(`spare_part_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequestList` ADD CONSTRAINT `PurchaseRequestList_purchase_req_id_fkey` FOREIGN KEY (`purchase_req_id`) REFERENCES `PurchaseRequest`(`purchase_request_id`) ON DELETE CASCADE ON UPDATE CASCADE;
