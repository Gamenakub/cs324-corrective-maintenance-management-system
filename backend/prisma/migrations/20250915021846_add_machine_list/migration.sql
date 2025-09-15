/*
  Warnings:

  - You are about to drop the column `serial_no` on the `RepairRequest` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `RepairRequest` DROP COLUMN `serial_no`;

-- CreateTable
CREATE TABLE `MachineReqList` (
    `repair_request_id` INTEGER NOT NULL,
    `serial_no` VARCHAR(191) NOT NULL,
    `expected_date` DATETIME(3) NULL,
    `description` VARCHAR(191) NULL,

    PRIMARY KEY (`repair_request_id`, `serial_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MachineTaskList` (
    `task_no` INTEGER NOT NULL,
    `serial_no` VARCHAR(191) NOT NULL,
    `repair_request_id` INTEGER NOT NULL,
    `expected_date` DATETIME(3) NULL,
    `description` VARCHAR(191) NULL,

    PRIMARY KEY (`task_no`, `serial_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Comment` (
    `comment_id` INTEGER NOT NULL AUTO_INCREMENT,
    `detail` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `repair_request_id` INTEGER NOT NULL,
    `serial_no` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`comment_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Machine` ADD CONSTRAINT `Machine_machine_type_fkey` FOREIGN KEY (`machine_type`) REFERENCES `MachineType`(`machine_type`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineReqList` ADD CONSTRAINT `MachineReqList_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineReqList` ADD CONSTRAINT `MachineReqList_serial_no_fkey` FOREIGN KEY (`serial_no`) REFERENCES `Machine`(`serial_no`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineTaskList` ADD CONSTRAINT `MachineTaskList_task_no_fkey` FOREIGN KEY (`task_no`) REFERENCES `RepairTask`(`task_no`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineTaskList` ADD CONSTRAINT `MachineTaskList_serial_no_fkey` FOREIGN KEY (`serial_no`) REFERENCES `Machine`(`serial_no`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MachineTaskList` ADD CONSTRAINT `MachineTaskList_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Comment` ADD CONSTRAINT `Comment_repair_request_id_serial_no_fkey` FOREIGN KEY (`repair_request_id`, `serial_no`) REFERENCES `MachineReqList`(`repair_request_id`, `serial_no`) ON DELETE RESTRICT ON UPDATE CASCADE;
