-- CreateTable
CREATE TABLE "abonnement_utilisateur" (
    "id" TEXT NOT NULL,
    "utilisateurId" TEXT NOT NULL,
    "formuleId" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateFin" TIMESTAMP(3),
    "statut" TEXT NOT NULL DEFAULT 'actif',

    CONSTRAINT "abonnement_utilisateur_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "abonnement_utilisateur" ADD CONSTRAINT "abonnement_utilisateur_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "abonnement_utilisateur" ADD CONSTRAINT "abonnement_utilisateur_formuleId_fkey" FOREIGN KEY ("formuleId") REFERENCES "formule_abonnement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
