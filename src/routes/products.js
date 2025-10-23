const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const { canCreateProductInBoutique } = require('../utils/subscriptionLimits');

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    console.log('Get all products request received');
    const { page = 1, limit = 10, category, search, isActive, boutiqueId, validationStatus } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      isActive: isActive !== 'false' // Par défaut, afficher seulement les produits actifs
    };
    
    if (category) {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (boutiqueId) {
      where.boutiqueId = boutiqueId;
    }
    if (validationStatus) {
      where.validationStatus = validationStatus;
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        boutique: {
          select: {
            name: true,
            phone: true,
            whatsapp: true,
            user: {
              select: {
                name: true,
                phone: true
              }
            }
          }
        }
      },
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.product.count({ where });

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        boutique: {
          select: {
            name: true,
            address: true,
            phone: true,
            whatsapp: true,
            user: {
              select: {
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create product (Vendor only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, stockQuantity, images, category, boutiqueId } = req.body;

    // Vérifier que l'utilisateur est un vendeur ou admin
    if (req.user.role !== 'VENDOR' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Seuls les vendeurs peuvent créer des produits.' });
    }

    // Vérifier que la boutique appartient au vendeur (si pas admin)
    if (req.user.role !== 'ADMIN' && boutiqueId) {
      const boutique = await prisma.boutique.findUnique({
        where: { id: boutiqueId }
      });
      
      if (!boutique || boutique.vendorId !== req.user.userId) {
        return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez créer des produits que pour vos propres boutiques.' });
      }
    }

    // Vérifier les limites d'abonnement pour les vendeurs (TEMPORAIREMENT DÉSACTIVÉ)
    console.log('=== VÉRIFICATION DES LIMITES DÉSACTIVÉE ===');
    console.log('Vendeur ID:', req.user.userId);
    console.log('Boutique ID:', boutiqueId);
    console.log('Rôle utilisateur:', req.user.role);
    console.log('⚠️ ATTENTION: Vérification des limites désactivée pour debug');
    
    // TODO: Réactiver la vérification des limites après résolution du problème
    /*
    if (req.user.role === 'VENDOR' && boutiqueId) {
      try {
        console.log('=== DEBUG LIMITES PRODUITS ===');
        console.log('Vendeur ID:', req.user.userId);
        console.log('Boutique ID:', boutiqueId);
        console.log('Rôle utilisateur:', req.user.role);
        
        const limits = await canCreateProductInBoutique(req.user.userId, boutiqueId);
        console.log('Limites récupérées:', JSON.stringify(limits, null, 2));
        
        if (!limits.canCreate) {
          console.log('❌ LIMITE ATTEINTE - Blocage de la création');
          console.log('Détails:', {
            current: limits.currentProduits,
            max: limits.maxProduits,
            formule: limits.formuleIntitule
          });
          return res.status(403).json({ 
            message: `Limite de produits atteinte. Vous avez ${limits.currentProduits}/${limits.maxProduits} produits avec votre abonnement "${limits.formuleIntitule}".`,
            limits: {
              current: limits.currentProduits,
              max: limits.maxProduits,
              remaining: limits.remainingProduits,
              formule: limits.formuleIntitule,
              boutique: limits.boutiqueName
            }
          });
        }
        console.log('✅ LIMITES OK - Création autorisée');
      } catch (limitError) {
        console.error('❌ ERREUR lors de la vérification des limites:', limitError);
        console.log('Continuation sans vérification des limites');
      }
    } else {
      console.log('=== PAS DE VÉRIFICATION DES LIMITES ===');
      console.log('Rôle:', req.user.role);
      console.log('Boutique ID:', boutiqueId);
    }
    */
    console.log(" Création de produit !!!!!!!!!! :", req.body);
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stockQuantity: parseInt(stockQuantity || 0),
        images: images || [],
        category,
        boutiqueId,
        isActive: true, // Tous les produits sont actifs par défaut
        isAvailable: true // Tous les produits sont disponibles par défaut
      },
      include: {
        boutique: {
          select: {
            name: true,
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });
    console.log("creation de produit");
    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Erreur lors de la création du produit' });
  }
});

// Update product (Vendor only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, stockQuantity, images, category, boutiqueId, isActive, isAvailable } = req.body;

    // Vérifier que le produit appartient au vendeur ou que l'utilisateur est admin
    const existingProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        boutique: {
          select: {
            vendorId: true
          }
        }
      }
    });

    if (!existingProduct) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    if (existingProduct.boutique.vendorId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez modifier que vos propres produits.' });
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        price: parseFloat(price),
        stockQuantity: parseInt(stockQuantity || 0),
        images: images || [],
        category,
        boutiqueId,
        isActive,
        isAvailable
      },
      include: {
        boutique: {
          select: {
            name: true,
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    res.json(product);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour du produit' });
  }
});

// Delete product (Vendor only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que le produit appartient au vendeur ou que l'utilisateur est admin
    const existingProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        boutique: {
          select: {
            vendorId: true
          }
        }
      }
    });

    if (!existingProduct) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    if (existingProduct.boutique.vendorId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez supprimer que vos propres produits.' });
    }

    await prisma.product.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Produit supprimé avec succès' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du produit' });
  }
});




module.exports = router;
