/*
  Warnings:

  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `Request` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `user_id` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `User` DROP PRIMARY KEY,
    DROP COLUMN `id`,
    ADD COLUMN `user_id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`user_id`);

-- DropTable
DROP TABLE `Request`;

-- CreateTable
CREATE TABLE `RepairRequest` (
    `repair_request_id` INTEGER NOT NULL AUTO_INCREMENT,
    `machine_id` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `requested_by` INTEGER NOT NULL,
    `deadline` DATETIME(3) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',

    PRIMARY KEY (`repair_request_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RepairTask` (
    `task_no` INTEGER NOT NULL AUTO_INCREMENT,
    `repair_request_id` INTEGER NOT NULL,
    `technician_id` INTEGER NOT NULL,
    `task_status` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `start_time` DATETIME(3) NOT NULL,
    `end_time` DATETIME(3) NULL,

    PRIMARY KEY (`task_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RepairRequest` ADD CONSTRAINT `RepairRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairTask` ADD CONSTRAINT `RepairTask_repair_request_id_fkey` FOREIGN KEY (`repair_request_id`) REFERENCES `RepairRequest`(`repair_request_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairTask` ADD CONSTRAINT `RepairTask_technician_id_fkey` FOREIGN KEY (`technician_id`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
