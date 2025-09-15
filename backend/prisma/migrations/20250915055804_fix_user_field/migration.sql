/*
  Warnings:

  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `user_id` on the `User` table. All the data in the column will be lost.
  - Added the required column `id` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `PurchaseRequest` DROP FOREIGN KEY `PurchaseRequest_approved_by_fkey`;

-- DropForeignKey
ALTER TABLE `PurchaseRequest` DROP FOREIGN KEY `PurchaseRequest_requested_by_fkey`;

-- DropForeignKey
ALTER TABLE `RepairRequest` DROP FOREIGN KEY `RepairRequest_requested_by_fkey`;

-- DropForeignKey
ALTER TABLE `RepairRequest` DROP FOREIGN KEY `RepairRequest_requested_to_fkey`;

-- DropForeignKey
ALTER TABLE `RepairTask` DROP FOREIGN KEY `RepairTask_technician_id_fkey`;

-- DropForeignKey
ALTER TABLE `SparePartRequest` DROP FOREIGN KEY `SparePartRequest_approved_by_fkey`;

-- DropForeignKey
ALTER TABLE `SparePartRequest` DROP FOREIGN KEY `SparePartRequest_requested_by_fkey`;

-- DropIndex
DROP INDEX `PurchaseRequest_approved_by_fkey` ON `PurchaseRequest`;

-- DropIndex
DROP INDEX `PurchaseRequest_requested_by_fkey` ON `PurchaseRequest`;

-- DropIndex
DROP INDEX `RepairRequest_requested_by_fkey` ON `RepairRequest`;

-- DropIndex
DROP INDEX `RepairRequest_requested_to_fkey` ON `RepairRequest`;

-- DropIndex
DROP INDEX `RepairTask_technician_id_fkey` ON `RepairTask`;

-- DropIndex
DROP INDEX `SparePartRequest_approved_by_fkey` ON `SparePartRequest`;

-- DropIndex
DROP INDEX `SparePartRequest_requested_by_fkey` ON `SparePartRequest`;

-- AlterTable
ALTER TABLE `User` DROP PRIMARY KEY,
    DROP COLUMN `user_id`,
    ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AddForeignKey
ALTER TABLE `RepairRequest` ADD CONSTRAINT `RepairRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairRequest` ADD CONSTRAINT `RepairRequest_requested_to_fkey` FOREIGN KEY (`requested_to`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RepairTask` ADD CONSTRAINT `RepairTask_technician_id_fkey` FOREIGN KEY (`technician_id`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SparePartRequest` ADD CONSTRAINT `SparePartRequest_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_requested_by_fkey` FOREIGN KEY (`requested_by`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PurchaseRequest` ADD CONSTRAINT `PurchaseRequest_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
