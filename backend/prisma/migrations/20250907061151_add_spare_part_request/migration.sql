-- AlterTable
ALTER TABLE `SparePart` MODIFY `unit` VARCHAR(191) NOT NULL,
    MODIFY `quantity` INTEGER NOT NULL DEFAULT 0,
    MODIFY `available` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `SparePartRequest` (
    `spare_part_request_id` INTEGER NOT NULL AUTO_INCREMENT,
    `request_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` VARCHAR(191) NOT NULL DEFAULT 'new',
    `requested_by` INTEGER NOT NULL,
    `approved_by` INTEGER NULL,
    `task_no` INTEGER NOT NULL,
    `repair_request_id` INTEGER NOT NULL,

    PRIMARY KEY (`spare_part_request_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SparePartRequestList` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `spare_part_request_id` INTEGER NOT NULL,
    `part_id` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PurchaseRequest` (
    `purchase_request_id` INTEGER NOT NULL AUTO_INCREMENT,
    `requested_by` INTEGER NOT NULL,
    `request_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` VARCHAR(191) NOT NULL DEFAULT 'new',
    `approved_by` INTEGER NULL,
    `task_no` INTEGER NOT NULL,
    `repair_request_id` INTEGER NOT NULL,
    `spare_part_request_id` INTEGER NOT NULL,

    PRIMARY KEY (`purchase_request_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PurchaseRequestList` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `purchase_req_id` INTEGER NOT NULL,
    `part_id` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `User`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequestList` ADD CONSTRAINT `SparePartRequestList_part_id_fkey` FOREIGN KEY (`part_id`) REFERENCES `SparePart`(`part_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequestList` ADD CONSTRAINT `SparePartRequestList_spare_part_request_id_fkey` FOREIGN KEY (`spare_part_request_id`) REFERENCES `SparePartRequest`(`spare_part_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `User`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_spare_part_request_id_fkey` FOREIGN KEY (`spare_part_request_id`) REFERENCES `SparePartRequest`(`spare_part_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequestList` ADD CONSTRAINT `PurchaseRequestList_purchase_req_id_fkey` FOREIGN KEY (`purchase_req_id`) REFERENCES `PurchaseRequest`(`purchase_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequestList` ADD CONSTRAINT `PurchaseRequestList_part_id_fkey` FOREIGN KEY (`part_id`) REFERENCES `SparePart`(`part_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
