/*
  Warnings:

  - Added the required column `requestedBy` to the `Request` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Request` ADD COLUMN `requestedBy` INTEGER NOT NULL;
