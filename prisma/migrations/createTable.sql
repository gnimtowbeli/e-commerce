-- ==========================================================
-- Script de création des tables pour le système d'abonnement
-- ==========================================================

-- Vérification de la connexion
SELECT 'Début de l''exécution du script' as status;

-- Création du schéma
CREATE SCHEMA IF NOT EXISTS socle;

-- Utilisation du schéma
SET search_path TO socle;

-- Message de confirmation
SELECT 'Schéma socle créé/utilisé avec succès' as status;

----------------------------------------------------------
-- TABLE DE LIAISON : formuleAbonnement
----------------------------------------------------------
CREATE TABLE IF NOT EXISTS s_formule_abonnement (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    intitule VARCHAR(255) NOT NULL,
    description TEXT,
    nombre_boutique INT NOT NULL DEFAULT 0,
    nombre_produit INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_formule_abonnement_code ON s_formule_abonnement(code);

-- Message de confirmation
SELECT 'Table s_formule_abonnement créée avec succès' as status;

----------------------------------------------------------
-- TABLE : abonnementUtilisateur
----------------------------------------------------------
CREATE TABLE IF NOT EXISTS s_abonnement_utilisateur (
    id SERIAL PRIMARY KEY,
    formule_abonnement_id INT NOT NULL,
    user_id VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    prix NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    date_debut TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_fin TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_formule_abonnement
        FOREIGN KEY (formule_abonnement_id)
        REFERENCES s_formule_abonnement(id)
        ON DELETE CASCADE
);

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_abonnement_user_id ON s_abonnement_utilisateur(user_id);
CREATE INDEX IF NOT EXISTS idx_abonnement_formule_id ON s_abonnement_utilisateur(formule_abonnement_id);
CREATE INDEX IF NOT EXISTS idx_abonnement_statut ON s_abonnement_utilisateur(statut);

-- Message de confirmation
SELECT 'Table s_abonnement_utilisateur créée avec succès' as status;

-- Insertion de données de test (optionnel)
INSERT INTO s_formule_abonnement (code, intitule, description, nombre_boutique, nombre_produit) 
VALUES 
    ('BASIC', 'Formule Basique', 'Formule de base pour débuter', 1, 10),
    ('PREMIUM', 'Formule Premium', 'Formule avancée avec plus de fonctionnalités', 3, 50),
    ('ENTERPRISE', 'Formule Entreprise', 'Formule complète pour les entreprises', 10, 200)
ON CONFLICT (code) DO NOTHING;

-- Message final
SELECT 'Script exécuté avec succès !' as status;
SELECT 'Tables créées : s_formule_abonnement, s_abonnement_utilisateur' as info;
