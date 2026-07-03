/*
  Warnings:

  - You are about to drop the `option` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `poll` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `option` DROP FOREIGN KEY `Option_pollId_fkey`;

-- DropTable
DROP TABLE `option`;

-- DropTable
DROP TABLE `poll`;

-- CreateTable
CREATE TABLE `Escolha` (
    `id` VARCHAR(191) NOT NULL ,
    `opcaoA` VARCHAR(191) NOT NULL,
    `opcaoB` VARCHAR(191) NOT NULL,
    `votosA` INTEGER NOT NULL DEFAULT 0,
    `votosB` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
