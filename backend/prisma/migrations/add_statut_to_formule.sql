-- Ajouter la colonne statut à la table formule_abonnement
-- ==========================================================

-- Ajouter la colonne statut à la table formule_abonnement
ALTER TABLE formule_abonnement 
ADD COLUMN IF NOT EXISTS statut BOOLEAN NOT NULL DEFAULT TRUE;

-- Mettre à jour les formules existantes pour qu'elles soient actives
UPDATE formule_abonnement 
SET statut = TRUE
WHERE statut IS NULL;

-- Message de confirmation
SELECT 'Colonne statut ajoutée à la table formule_abonnement avec succès' as status;
