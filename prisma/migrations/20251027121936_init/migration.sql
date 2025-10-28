/*
  Warnings:

  - You are about to drop the `FormuleAbonnement` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "FormuleAbonnement";

-- CreateTable
CREATE TABLE "formule_abonnement" (
    "id" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "description" TEXT,
    "prix" DOUBLE PRECISION NOT NULL,
    "statut" BOOLEAN NOT NULL DEFAULT true,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateModification" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "formule_abonnement_pkey" PRIMARY KEY ("id")
);
