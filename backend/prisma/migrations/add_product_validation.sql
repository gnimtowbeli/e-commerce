-- Migration pour ajouter les champs de validation des produits
-- ==========================================================

-- Ajouter l'enum ProductValidationStatus
CREATE TYPE "ProductValidationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- Ajouter les nouveaux champs à la table products
ALTER TABLE "products" 
ADD COLUMN "validationStatus" "ProductValidationStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN "validatedAt" TIMESTAMP(3),
ADD COLUMN "validatedBy" TEXT,
ADD COLUMN "rejectionReason" TEXT;

-- Mettre à jour les produits existants pour qu'ils soient en attente
UPDATE "products" 
SET "validationStatus" = 'PENDING', 
    "isActive" = false, 
    "isAvailable" = false 
WHERE "validationStatus" IS NULL;

-- Message de confirmation
SELECT 'Migration de validation des produits appliquée avec succès' as status;
