-- Migration pour déplacer les tables d'abonnement du schéma socle vers public
-- ==========================================================

-- Supprimer les tables du schéma socle si elles existent
DROP TABLE IF EXISTS socle.s_abonnement_utilisateur CASCADE;
DROP TABLE IF EXISTS socle.s_formule_abonnement CASCADE;

-- Supprimer le schéma socle
DROP SCHEMA IF EXISTS socle CASCADE;

-- Créer les tables dans le schéma public
-- ==========================================================

-- TABLE : formule_abonnement
CREATE TABLE IF NOT EXISTS formule_abonnement (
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
CREATE INDEX IF NOT EXISTS idx_formule_abonnement_code ON formule_abonnement(code);

-- TABLE : abonnement_utilisateur
CREATE TABLE IF NOT EXISTS abonnement_utilisateur (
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
        REFERENCES formule_abonnement(id)
        ON DELETE CASCADE
);

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_abonnement_user_id ON abonnement_utilisateur(user_id);
CREATE INDEX IF NOT EXISTS idx_abonnement_formule_id ON abonnement_utilisateur(formule_abonnement_id);
CREATE INDEX IF NOT EXISTS idx_abonnement_statut ON abonnement_utilisateur(statut);

-- Insertion de données de test
INSERT INTO formule_abonnement (code, intitule, description, nombre_boutique, nombre_produit) 
VALUES 
    ('BASIC', 'Formule Basique', 'Formule de base pour débuter', 1, 10),
    ('PREMIUM', 'Formule Premium', 'Formule avancée avec plus de fonctionnalités', 3, 50),
    ('ENTERPRISE', 'Formule Entreprise', 'Formule complète pour les entreprises', 10, 200)
ON CONFLICT (code) DO NOTHING;

-- Message de confirmation
SELECT 'Tables d''abonnement déplacées vers le schéma public avec succès' as status;
