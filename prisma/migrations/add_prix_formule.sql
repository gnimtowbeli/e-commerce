-- Ajouter la colonne prix_formule à la table formule_abonnement
-- ==========================================================

-- Ajouter la colonne prix_formule à la table formule_abonnement
ALTER TABLE formule_abonnement 
ADD COLUMN IF NOT EXISTS prix_formule NUMERIC(10, 2) NOT NULL DEFAULT 0.00;

-- Mettre à jour les formules existantes avec des prix par défaut
UPDATE formule_abonnement 
SET prix_formule = CASE 
    WHEN code = 'BASIC' THEN 5000.00
    WHEN code = 'PREMIUM' THEN 15000.00
    WHEN code = 'ENTERPRISE' THEN 50000.00
    ELSE 0.00
END
WHERE prix_formule = 0.00;

-- Message de confirmation
SELECT 'Colonne prix_formule ajoutée à la table formule_abonnement avec succès' as status;
