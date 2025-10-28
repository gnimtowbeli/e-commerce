/*
  Warnings:

  - Added the required column `code` to the `formule_abonnement` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "formule_abonnement" ADD COLUMN     "code" TEXT NOT NULL;
