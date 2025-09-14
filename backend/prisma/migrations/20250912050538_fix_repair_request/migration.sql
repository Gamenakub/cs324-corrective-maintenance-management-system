/*
  Warnings:

  - You are about to drop the column `machine_id` on the `RepairRequest` table. All the data in the column will be lost.
  - Added the required column `serial_no` to the `RepairRequest` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `RepairRequest` DROP COLUMN `machine_id`,
    ADD COLUMN `serial_no` VARCHAR(191) NOT NULL;
