-- AlterTable
ALTER TABLE `PurchaseRequest` ADD COLUMN `reject_reason` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `SparePartRequest` ADD COLUMN `reject_reason` VARCHAR(191) NULL;
