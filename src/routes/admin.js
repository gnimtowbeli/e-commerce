const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Appliquer l'authentification à toutes les routes admin
router.use(authenticateToken);

// Middleware pour vérifier si l'utilisateur est admin
const requireAdmin = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'Non authentifié' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Admin requis.' });
    }

    req.adminUser = user;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Erreur de vérification admin' });
  }
};

// === GESTION DES UTILISATEURS ===

// Obtenir tous les utilisateurs
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, isBlocked } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (role) where.role = role;
    if (isBlocked !== undefined) where.isBlocked = isBlocked === 'true';

    const users = await prisma.user.findMany({
      where,
      include: {
        boutiques: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        }
      },
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.user.count({ where });

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des utilisateurs' });
  }
});

// Obtenir un utilisateur par ID
router.get('/users/:id', requireAdmin, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        boutiques: true,
        securityEvents: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        loginAttempts: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement de l\'utilisateur' });
  }
});

// Créer un utilisateur (admin)
router.post('/users', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = 'USER',
      isBlocked = false
    } = req.body;

    // Validation: email ou phone requis
    if (!email && !phone) {
      return res.status(400).json({ message: 'Email ou téléphone requis' });
    }

    // Check if user already exists
    const whereClause = email ? { email } : { phone };
    const existingUser = await prisma.user.findFirst({
      where: whereClause
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Utilisateur déjà existant' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const userData = {
      name,
      passwordHash: hashedPassword,
      role,
      isBlocked,
      isApproved: true // Les comptes créés par l'admin sont automatiquement approuvés
    };

    // Ajouter email et phone seulement s'ils sont fournis
    if (email) userData.email = email;
    if (phone) userData.phone = phone;

    const user = await prisma.user.create({
      data: userData
    });

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de l\'utilisateur' });
  }
});

// Modifier un utilisateur
router.put('/users/:id', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      isBlocked
    } = req.body;

    const updateData = {
      name,
      role,
      isBlocked
    };

    // Ajouter email et phone seulement s'ils sont fournis
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;

    // Si un nouveau mot de passe est fourni
    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json({
      message: 'Utilisateur modifié avec succès',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'utilisateur' });
  }
});

// Bloquer/Débloquer un utilisateur
router.patch('/users/:id/block', requireAdmin, async (req, res) => {
  try {
    const { isBlocked } = req.body;
    
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isBlocked },
      include: {
        boutiques: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        }
      }
    });

    // Si l'utilisateur est bloqué, désactiver ses boutiques
    if (isBlocked) {
      await prisma.boutique.updateMany({
        where: { vendorId: req.params.id },
        data: { isActive: false }
      });
    }

    res.json({
      message: `Utilisateur ${isBlocked ? 'bloqué' : 'débloqué'} avec succès`,
      user
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut' });
  }
});

// Approuver/Refuser un utilisateur
router.patch('/users/:id/approve', requireAdmin, async (req, res) => {
  try {
    const { isApproved } = req.body;
    
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isApproved },
      include: {
        boutiques: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        }
      }
    });

    res.json({
      message: `Utilisateur ${isApproved ? 'approuvé' : 'refusé'} avec succès`,
      user
    });
  } catch (error) {
    console.error('Approve user error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'approbation' });
  }
});

// === GESTION DES BOUTIQUES ===

// Obtenir toutes les boutiques
router.get('/boutiques', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, isActive, quartier } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (isActive !== undefined) where.isActive = isActive === 'true';
    if (quartier) where.quartier = { contains: quartier, mode: 'insensitive' };

    const boutiques = await prisma.boutique.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isBlocked: true
          }
        }
      },
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.boutique.count({ where });

    res.json({
      boutiques,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get boutiques error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des boutiques' });
  }
});

// Obtenir une boutique par ID
router.get('/boutiques/:id', requireAdmin, async (req, res) => {
  try {
    const boutique = await prisma.boutique.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isBlocked: true
          }
        }
      }
    });

    if (!boutique) {
      return res.status(404).json({ message: 'Boutique non trouvée' });
    }

    res.json(boutique);
  } catch (error) {
    console.error('Get boutique error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement de la boutique' });
  }
});

// Modifier une boutique
router.put('/boutiques/:id', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      address,
      quartier,
      phone,
      whatsapp,
      email,
      openingHours,
      specialties,
      logo
    } = req.body;

    const boutique = await prisma.boutique.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        address,
        quartier,
        phone,
        whatsapp,
        email,
        openingHours,
        specialties: specialties || [],
        logo
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.json({
      message: 'Boutique modifiée avec succès',
      boutique
    });
  } catch (error) {
    console.error('Update boutique error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de la boutique' });
  }
});

// Activer/Désactiver une boutique
router.patch('/boutiques/:id/status', requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const boutique = await prisma.boutique.update({
      where: { id: req.params.id },
      data: { isActive },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.json({
      message: `Boutique ${isActive ? 'activée' : 'désactivée'} avec succès`,
      boutique
    });
  } catch (error) {
    console.error('Toggle boutique status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut' });
  }
});

// Créer une boutique (admin)
router.post('/boutiques', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      address,
      quartier,
      phone,
      whatsapp,
      email,
      openingHours,
      specialties,
      vendorId
    } = req.body;

    // Vérifier que le vendeur existe
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId }
    });

    if (!vendor) {
      return res.status(404).json({ message: 'Vendeur non trouvé' });
    }

    if (vendor.role !== 'VENDOR' && vendor.role !== 'ADMIN') {
      return res.status(400).json({ message: 'L\'utilisateur doit être un vendeur ou un admin' });
    }

    const boutique = await prisma.boutique.create({
      data: {
        name,
        description,
        address,
        quartier,
        phone,
        whatsapp,
        email,
        openingHours,
        specialties: specialties || [],
        vendorId,
        isActive: true,
        isSuspended: false,
        assignedReferenceCode: `REF-${Date.now().toString(36).toUpperCase()}`,
        codeUsageCount: 0,
        maxCodeUsage: 100
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Boutique créée avec succès',
      boutique
    });
  } catch (error) {
    console.error('Create boutique error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la boutique' });
  }
});

// === GESTION DES PRODUITS ===

// Obtenir tous les produits
router.get('/products', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, isActive } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (category) where.category = category;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const products = await prisma.product.findMany({
      where,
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
    res.status(500).json({ message: 'Erreur lors du chargement des produits' });
  }
});

// Obtenir un produit par ID
router.get('/products/:id', requireAdmin, async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        reviews: {
          include: {
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement du produit' });
  }
});

// Créer un produit
router.post('/products', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      images,
      category,
      boutiqueId,
      isActive = true
    } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stockQuantity: parseInt(stock),
        images: images || [],
        category,
        boutiqueId,
        isActive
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

    res.status(201).json({
      message: 'Produit créé avec succès',
      product
    });
  } catch (error) {
    console.error('Create product error:', error);
    console.error('Error details:', error.message);
    res.status(500).json({ 
      message: 'Erreur lors de la création du produit',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Modifier un produit
router.put('/products/:id', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      images,
      category,
      boutiqueId,
      isActive
    } = req.body;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        price: parseFloat(price),
        stockQuantity: parseInt(stock),
        images: images || [],
        category,
        boutiqueId,
        isActive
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

    res.json({
      message: 'Produit modifié avec succès',
      product
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du produit' });
  }
});

// Activer/Désactiver un produit
router.patch('/products/:id/status', requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive }
    });

    res.json({
      message: `Produit ${isActive ? 'activé' : 'désactivé'} avec succès`,
      product
    });
  } catch (error) {
    console.error('Toggle product status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut' });
  }
});

// === STATISTIQUES ===

// Obtenir les statistiques générales
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalVendors,
      totalBoutiques,
      totalProducts,
      blockedUsers,
      activeBoutiques,
      activeProducts,
      pendingApprovals
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'VENDOR' } }),
      prisma.boutique.count(),
      prisma.product.count(),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.boutique.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.user.count({ where: { isApproved: false } })
    ]);

    res.json({
      users: {
        total: totalUsers,
        vendors: totalVendors,
        blocked: blockedUsers,
        pendingApprovals
      },
      boutiques: {
        total: totalBoutiques,
        active: activeBoutiques
      },
      products: {
        total: totalProducts,
        active: activeProducts
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des statistiques' });
  }
});

// Obtenir le nombre d'utilisateurs en attente d'approbation
router.get('/pending-approvals', requireAdmin, async (req, res) => {
  try {
    const count = await prisma.user.count({ 
      where: { isApproved: false } 
    });

    res.json({ count });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des approbations en attente' });
  }
});

module.exports = router;
