-- DropForeignKey
ALTER TABLE `RepairTask` DROP FOREIGN KEY `RepairTask_technician_id_fkey`;

-- DropIndex
DROP INDEX `RepairTask_technician_id_fkey` ON `RepairTask`;

-- AlterTable
ALTER TABLE `RepairTask` MODIFY `technician_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `RepairTask` ADD CONSTRAINT `RepairTask_technician_id_fkey` FOREIGN KEY (`technician_id`) REFERENCES `User`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;
