/*
  Warnings:

  - The primary key for the `Machine` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `machineType` on the `Machine` table. All the data in the column will be lost.
  - You are about to drop the column `serialNo` on the `Machine` table. All the data in the column will be lost.
  - You are about to drop the column `machineId` on the `Request` table. All the data in the column will be lost.
  - You are about to drop the column `requestedBy` on the `Request` table. All the data in the column will be lost.
  - You are about to drop the column `profilePath` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `signaturePath` on the `User` table. All the data in the column will be lost.
  - Added the required column `machine_type` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `serial_no` to the `Machine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `machine_id` to the `Request` table without a default value. This is not possible if the table is not empty.
  - Added the required column `requested_by` to the `Request` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Machine` DROP PRIMARY KEY,
    DROP COLUMN `machineType`,
    DROP COLUMN `serialNo`,
    ADD COLUMN `machine_type` VARCHAR(191) NOT NULL,
    ADD COLUMN `serial_no` VARCHAR(191) NOT NULL,
    ADD PRIMARY KEY (`serial_no`);

-- AlterTable
ALTER TABLE `Request` DROP COLUMN `machineId`,
    DROP COLUMN `requestedBy`,
    ADD COLUMN `machine_id` VARCHAR(191) NOT NULL,
    ADD COLUMN `requested_by` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `User` DROP COLUMN `profilePath`,
    DROP COLUMN `signaturePath`,
    ADD COLUMN `profile_path` VARCHAR(191) NULL,
    ADD COLUMN `signature_path` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `SparePart` (
    `part_id` INTEGER NOT NULL AUTO_INCREMENT,
    `part_name` VARCHAR(191) NOT NULL,
    `unit` INTEGER NOT NULL,
    `quantity` INTEGER NOT NULL,
    `available` INTEGER NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'active',

    PRIMARY KEY (`part_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
