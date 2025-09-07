/*
  Warnings:

  - Added the required column `requested_to` to the `RepairRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `RepairRequest` ADD COLUMN `requested_to` INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE `RepairRequest` ADD CONSTRAINT `RepairRequest_requested_to_fkey` FOREIGN KEY (`requested_to`) REFERENCES `User`(`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
