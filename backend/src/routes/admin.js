const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const { uploadProductImages, uploadBoutiqueLogo, uploadAdImage } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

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

// Appliquer le middleware admin à toutes les routes
router.use(requireAdmin);

// === GESTION DES UTILISATEURS ===

// Obtenir tous les utilisateurs
router.get('/users', async (req, res) => {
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
router.get('/users/:id', async (req, res) => {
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
router.post('/users', async (req, res) => {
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
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash: hashedPassword,
        role,
        isBlocked
      }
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
router.put('/users/:id', async (req, res) => {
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
      email,
      phone,
      role,
      isBlocked
    };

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
router.patch('/users/:id/block', async (req, res) => {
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

// === GESTION DES BOUTIQUES ===

// Obtenir toutes les boutiques
router.get('/boutiques', async (req, res) => {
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
router.get('/boutiques/:id', async (req, res) => {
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
router.put('/boutiques/:id', async (req, res) => {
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
router.patch('/boutiques/:id/status', async (req, res) => {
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
router.post('/boutiques', async (req, res) => {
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
router.get('/products', async (req, res) => {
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
router.get('/products/:id', async (req, res) => {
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
router.post('/products', async (req, res) => {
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

    // Vérifier que la boutique est active
    if (boutiqueId) {
      const boutique = await prisma.boutique.findUnique({
        where: { id: boutiqueId },
        select: { isActive: true, name: true }
      });
      
      if (!boutique) {
        return res.status(404).json({ message: 'Boutique non trouvée.' });
      }
      
      if (!boutique.isActive) {
        return res.status(403).json({ 
          message: `Impossible d'ajouter des produits à la boutique "${boutique.name}" car elle est inactive. Veuillez d'abord activer la boutique.` 
        });
      }
    }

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
router.put('/products/:id', async (req, res) => {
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
router.patch('/products/:id/status', async (req, res) => {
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

// === GESTION DES ABONNEMENTS ===

// Obtenir toutes les formules d'abonnement
router.get('/subscription-plans', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Utiliser une requête SQL simple et sécurisée
    let whereClause = '';
    let params = [];
    
    if (search) {
      whereClause = 'WHERE intitule ILIKE $1 OR description ILIKE $1 OR code ILIKE $1';
      params.push(`%${search}%`);
    }

    const plans = await prisma.$queryRawUnsafe(`
      SELECT * FROM formule_abonnement 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, ...params, parseInt(limit), parseInt(skip));

    const totalResult = await prisma.$queryRawUnsafe(`
      SELECT COUNT(*) as total FROM formule_abonnement 
      ${whereClause}
    `, ...params);

    const total = parseInt(totalResult[0].total);

    res.json({
      plans,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get subscription plans error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des formules d\'abonnement' });
  }
});

// Créer une formule d'abonnement
router.post('/subscription-plans', async (req, res) => {
  try {
    const { code, intitule, description, nombre_boutique, nombre_produit, prix_formule, statut } = req.body;

    // Validation des champs requis
    if (!code || !intitule || !nombre_boutique || !nombre_produit) {
      return res.status(400).json({ message: 'code, intitule, nombre_boutique et nombre_produit sont requis' });
    }

    // Vérifier que le code est unique
    const existingPlan = await prisma.$queryRawUnsafe(
      'SELECT id FROM formule_abonnement WHERE code = $1',
      code
    );

    if (existingPlan.length > 0) {
      return res.status(400).json({ message: 'Une formule avec ce code existe déjà' });
    }

    const plan = await prisma.$queryRawUnsafe(`
      INSERT INTO formule_abonnement (code, intitule, description, nombre_boutique, nombre_produit, prix_formule, statut)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, code, intitule, description, parseInt(nombre_boutique), parseInt(nombre_produit), parseFloat(prix_formule || 0), statut !== false);

    res.status(201).json({
      message: 'Formule d\'abonnement créée avec succès',
      plan: plan[0]
    });
  } catch (error) {
    console.error('Create subscription plan error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la formule d\'abonnement' });
  }
});

// Modifier une formule d'abonnement
router.put('/subscription-plans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { code, intitule, description, nombre_boutique, nombre_produit, prix_formule, statut } = req.body;

    // Validation des champs requis
    if (!code || !intitule || !nombre_boutique || !nombre_produit) {
      return res.status(400).json({ message: 'code, intitule, nombre_boutique et nombre_produit sont requis' });
    }

    // Vérifier que le code est unique (sauf pour cette formule)
    const existingPlan = await prisma.$queryRawUnsafe(
      'SELECT id FROM formule_abonnement WHERE code = $1 AND id != $2',
      code, parseInt(id)
    );

    if (existingPlan.length > 0) {
      return res.status(400).json({ message: 'Une formule avec ce code existe déjà' });
    }

    const plan = await prisma.$queryRawUnsafe(`
      UPDATE formule_abonnement 
      SET code = $1, intitule = $2, description = $3, 
          nombre_boutique = $4, nombre_produit = $5, prix_formule = $6, statut = $7,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `, code, intitule, description, parseInt(nombre_boutique), parseInt(nombre_produit), parseFloat(prix_formule || 0), statut !== false, parseInt(id));

    if (plan.length === 0) {
      return res.status(404).json({ message: 'Formule d\'abonnement non trouvée' });
    }

    res.json({
      message: 'Formule d\'abonnement modifiée avec succès',
      plan: plan[0]
    });
  } catch (error) {
    console.error('Update subscription plan error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de la formule d\'abonnement' });
  }
});

// Modifier le statut d'une formule d'abonnement
router.patch('/subscription-plans/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    const plan = await prisma.$queryRawUnsafe(`
      UPDATE formule_abonnement 
      SET statut = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, statut, parseInt(id));

    if (plan.length === 0) {
      return res.status(404).json({ message: 'Formule d\'abonnement non trouvée' });
    }

    res.json({
      message: `Formule d'abonnement ${statut ? 'activée' : 'désactivée'} avec succès`,
      plan: plan[0]
    });
  } catch (error) {
    console.error('Update subscription plan status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut de la formule' });
  }
});

// Supprimer une formule d'abonnement
router.delete('/subscription-plans/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier s'il y a des abonnements actifs pour cette formule
    const activeSubscriptions = await prisma.$queryRawUnsafe(
      'SELECT COUNT(*) as count FROM abonnement_utilisateur WHERE formule_abonnement_id = $1 AND statut = true',
      parseInt(id)
    );

    if (parseInt(activeSubscriptions[0].count) > 0) {
      return res.status(400).json({ 
        message: 'Impossible de supprimer cette formule car des abonnements actifs y sont liés' 
      });
    }

    await prisma.$queryRawUnsafe(
      'DELETE FROM formule_abonnement WHERE id = $1',
      parseInt(id)
    );

    res.json({ message: 'Formule d\'abonnement supprimée avec succès' });
  } catch (error) {
    console.error('Delete subscription plan error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la formule d\'abonnement' });
  }
});

// Obtenir tous les abonnements des utilisateurs
router.get('/subscriptions', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, statut } = req.query;
    const skip = (page - 1) * limit;

    let whereClause = '1=1';
    let params = [];

    if (search) {
      whereClause += ' AND (u.name ILIKE $1 OR u.email ILIKE $1 OR f.intitule ILIKE $1)';
      params.push(`%${search}%`);
    }

    if (statut !== undefined) {
      const paramIndex = params.length + 1;
      whereClause += ` AND au.statut = $${paramIndex}`;
      params.push(statut === 'true');
    }

    const subscriptions = await prisma.$queryRawUnsafe(`
      SELECT 
        au.id,
        au.user_id,
        au.formule_abonnement_id,
        au.description,
        au.prix,
        au.date_debut,
        au.date_fin,
        au.statut,
        au.created_at,
        u.name as user_name,
        u.email as user_email,
        u.phone as user_phone,
        f.intitule as plan_name,
        f.code as plan_code,
        f.nombre_boutique,
        f.nombre_produit
      FROM abonnement_utilisateur au
      JOIN users u ON au.user_id = u.id
      JOIN formule_abonnement f ON au.formule_abonnement_id = f.id
      WHERE ${whereClause}
      ORDER BY au.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, ...params, parseInt(limit), parseInt(skip));

    const totalResult = await prisma.$queryRawUnsafe(`
      SELECT COUNT(*) as total
      FROM abonnement_utilisateur au
      JOIN users u ON au.user_id = u.id
      JOIN formule_abonnement f ON au.formule_abonnement_id = f.id
      WHERE ${whereClause}
    `, ...params);

    const total = parseInt(totalResult[0].total);

    res.json({
      subscriptions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des abonnements' });
  }
});

// Attribuer un abonnement à un utilisateur
router.post('/subscriptions', async (req, res) => {
  try {
    const { user_id, formule_abonnement_id, description, prix, date_debut, date_fin } = req.body;

    // Validation des champs requis
    if (!user_id || !formule_abonnement_id) {
      return res.status(400).json({ message: 'user_id et formule_abonnement_id sont requis' });
    }

    // Vérifier que l'utilisateur existe et est un vendeur
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    if (user.role !== 'VENDOR') {
      return res.status(400).json({ message: 'Seuls les vendeurs peuvent avoir des abonnements' });
    }

    // Vérifier que la formule d'abonnement existe
    const plan = await prisma.$queryRawUnsafe(
      'SELECT * FROM formule_abonnement WHERE id = $1',
      parseInt(formule_abonnement_id)
    );

    if (plan.length === 0) {
      return res.status(404).json({ message: 'Formule d\'abonnement non trouvée' });
    }

    // Désactiver les abonnements précédents de cet utilisateur
    await prisma.$queryRawUnsafe(
      'UPDATE abonnement_utilisateur SET statut = false, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND statut = true',
      user_id
    );

    // Validation des dates
    const startDate = date_debut ? new Date(date_debut) : new Date();
    const endDate = date_fin ? new Date(date_fin) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 an par défaut
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ message: 'Format de date invalide' });
    }

    if (startDate >= endDate) {
      return res.status(400).json({ message: 'La date de début doit être antérieure à la date de fin' });
    }

    // Créer le nouvel abonnement
    const subscription = await prisma.$queryRawUnsafe(`
      INSERT INTO abonnement_utilisateur 
      (user_id, formule_abonnement_id, description, prix, date_debut, date_fin, statut)
      VALUES ($1, $2, $3, $4, $5, $6, true)
      RETURNING *
    `, user_id, parseInt(formule_abonnement_id), description || '', parseFloat(prix || 0), startDate, endDate);

    res.status(201).json({
      message: 'Abonnement attribué avec succès',
      subscription: subscription[0]
    });
  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({ 
      message: 'Erreur lors de l\'attribution de l\'abonnement',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Modifier le statut d'un abonnement
router.patch('/subscriptions/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    const subscription = await prisma.$queryRawUnsafe(`
      UPDATE abonnement_utilisateur 
      SET statut = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, statut, parseInt(id));

    if (subscription.length === 0) {
      return res.status(404).json({ message: 'Abonnement non trouvé' });
    }

    res.json({
      message: `Abonnement ${statut ? 'activé' : 'désactivé'} avec succès`,
      subscription: subscription[0]
    });
  } catch (error) {
    console.error('Update subscription status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut de l\'abonnement' });
  }
});

// Supprimer un abonnement
router.delete('/subscriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que l'abonnement existe
    const existingSubscription = await prisma.$queryRawUnsafe(
      'SELECT id FROM abonnement_utilisateur WHERE id = $1',
      parseInt(id)
    );

    if (existingSubscription.length === 0) {
      return res.status(404).json({ message: 'Abonnement non trouvé' });
    }

    // Supprimer l'abonnement
    await prisma.$queryRawUnsafe(
      'DELETE FROM abonnement_utilisateur WHERE id = $1',
      parseInt(id)
    );

    res.json({ message: 'Abonnement supprimé avec succès' });
  } catch (error) {
    console.error('Delete subscription error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'abonnement' });
  }
});

// Modifier un abonnement
router.put('/subscriptions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, formule_abonnement_id, description, prix, date_debut, date_fin } = req.body;

    // Validation des champs requis
    if (!user_id || !formule_abonnement_id) {
      return res.status(400).json({ message: 'user_id et formule_abonnement_id sont requis' });
    }

    // Vérifier que l'abonnement existe
    const existingSubscription = await prisma.$queryRawUnsafe(
      'SELECT id FROM abonnement_utilisateur WHERE id = $1',
      parseInt(id)
    );

    if (existingSubscription.length === 0) {
      return res.status(404).json({ message: 'Abonnement non trouvé' });
    }

    // Vérifier que l'utilisateur existe et est un vendeur
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    if (user.role !== 'VENDOR') {
      return res.status(400).json({ message: 'Seuls les vendeurs peuvent avoir des abonnements' });
    }

    // Vérifier que la formule d'abonnement existe
    const plan = await prisma.$queryRawUnsafe(
      'SELECT * FROM formule_abonnement WHERE id = $1',
      parseInt(formule_abonnement_id)
    );

    if (plan.length === 0) {
      return res.status(404).json({ message: 'Formule d\'abonnement non trouvée' });
    }

    // Validation des dates
    const startDate = date_debut ? new Date(date_debut) : new Date();
    const endDate = date_fin ? new Date(date_fin) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ message: 'Format de date invalide' });
    }

    if (startDate >= endDate) {
      return res.status(400).json({ message: 'La date de début doit être antérieure à la date de fin' });
    }

    // Mettre à jour l'abonnement
    const updatedSubscription = await prisma.$queryRawUnsafe(`
      UPDATE abonnement_utilisateur 
      SET user_id = $1, formule_abonnement_id = $2, description = $3, prix = $4, 
          date_debut = $5, date_fin = $6, updated_at = CURRENT_TIMESTAMP
      WHERE id = $7
      RETURNING *
    `, user_id, parseInt(formule_abonnement_id), description || '', 
       parseFloat(prix || 0), startDate, endDate, parseInt(id));

    res.json({
      message: 'Abonnement modifié avec succès',
      subscription: updatedSubscription[0]
    });
  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'abonnement' });
  }
});

// === STATISTIQUES ===

// Obtenir les statistiques générales
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalVendors,
      totalBoutiques,
      totalProducts,
      blockedUsers,
      activeBoutiques,
      activeProducts
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'VENDOR' } }),
      prisma.boutique.count(),
      prisma.product.count(),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.boutique.count({ where: { isActive: true } }),
      prisma.product.count({ where: { isActive: true } })
    ]);

    res.json({
      users: {
        total: totalUsers,
        vendors: totalVendors,
        blocked: blockedUsers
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

// === GESTION DES UPLOADS D'IMAGES ===

// Upload d'images de produits
router.post('/products/upload-images', uploadProductImages.array('images', 3), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Aucune image fournie' });
    }

    const imageUrls = req.files.map(file => `/imageProduit/${file.filename}`);
    
    res.json({
      message: 'Images uploadées avec succès',
      imageUrls
    });
  } catch (error) {
    console.error('Upload product images error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload des images' });
  }
});

// Suppression d'une image de produit
router.delete('/products/image/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../imageProduit', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.json({ message: 'Image supprimée avec succès' });
  } catch (error) {
    console.error('Delete product image error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'image' });
  }
});

// Upload de logo de boutique
router.post('/boutiques/upload-logo', uploadBoutiqueLogo.single('logo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun logo fourni' });
    }

    const logoUrl = `/logoBoutique/${req.file.filename}`;
    
    res.json({
      message: 'Logo uploadé avec succès',
      logoUrl
    });
  } catch (error) {
    console.error('Upload boutique logo error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload du logo' });
  }
});

// Suppression d'un logo de boutique
router.delete('/boutiques/logo/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../logoBoutique', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.json({ message: 'Logo supprimé avec succès' });
  } catch (error) {
    console.error('Delete boutique logo error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du logo' });
  }
});

// Upload d'image d'annonce
router.post('/ads/upload-image', uploadAdImage.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucune image fournie' });
    }

    const imageUrl = `/imgAnnonce/${req.file.filename}`;
    
    res.json({
      message: 'Image uploadée avec succès',
      imageUrl
    });
  } catch (error) {
    console.error('Upload ad image error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload de l\'image' });
  }
});

// Suppression d'une image d'annonce
router.delete('/ads/image/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../../imgAnnonce', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.json({ message: 'Image supprimée avec succès' });
  } catch (error) {
    console.error('Delete ad image error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'image' });
  }
});

// === GESTION DES CATÉGORIES ===

// Obtenir toutes les catégories
router.get('/categories', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, statut } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { libelle: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (statut) {
      where.statut = statut;
    }

    const [categories, total] = await Promise.all([
      prisma.categorie.findAll({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { libelle: 'asc' }
      }),
      prisma.categorie.count({ where })
    ]);

    res.json({
      categories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des catégories' });
  }
});

// Obtenir une catégorie par ID
router.get('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.categorie.findUnique({
      where: { id },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            price: true,
            isActive: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée' });
    }

    res.json(category);
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la catégorie' });
  }
});

// Créer une nouvelle catégorie
router.post('/categories', async (req, res) => {
  try {
    const { code, libelle, statut = 'ACTIF' } = req.body;

    if (!code || !libelle) {
      return res.status(400).json({ message: 'Code et libellé requis' });
    }

    // Vérifier si le code existe déjà
    const existingCategory = await prisma.categorie.findUnique({
      where: { code }
    });

    if (existingCategory) {
      return res.status(400).json({ message: 'Ce code de catégorie existe déjà' });
    }

    const category = await prisma.categorie.create({
      data: {
        code,
        libelle,
        statut
      }
    });

    res.status(201).json({
      message: 'Catégorie créée avec succès',
      category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la catégorie' });
  }
});

// Mettre à jour une catégorie
router.put('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { code, libelle, statut } = req.body;

    if (!code || !libelle) {
      return res.status(400).json({ message: 'Code et libellé requis' });
    }

    // Vérifier si le code existe déjà pour une autre catégorie
    const existingCategory = await prisma.categorie.findFirst({
      where: {
        code,
        NOT: { id }
      }
    });

    if (existingCategory) {
      return res.status(400).json({ message: 'Ce code de catégorie existe déjà' });
    }

    const category = await prisma.categorie.update({
      where: { id },
      data: {
        code,
        libelle,
        statut
      }
    });

    res.json({
      message: 'Catégorie mise à jour avec succès',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour de la catégorie' });
  }
});

// Supprimer une catégorie (changer le statut à SUPPRIME)
router.delete('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier s'il y a des produits associés
    const productsCount = await prisma.product.count({
      where: { categorieId: id }
    });

    if (productsCount > 0) {
      return res.status(400).json({ 
        message: `Impossible de supprimer cette catégorie. ${productsCount} produit(s) y sont associés.` 
      });
    }

    const category = await prisma.categorie.update({
      where: { id },
      data: { statut: 'SUPPRIME' }
    });

    res.json({
      message: 'Catégorie supprimée avec succès',
      category
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la catégorie' });
  }
});

// Activer/Désactiver une catégorie
router.patch('/categories/:id/toggle-status', async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    if (!['ACTIF', 'INACTIF'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide. Utilisez ACTIF ou INACTIF' });
    }

    const category = await prisma.categorie.update({
      where: { id },
      data: { statut }
    });

    res.json({
      message: `Catégorie ${statut === 'ACTIF' ? 'activée' : 'désactivée'} avec succès`,
      category
    });
  } catch (error) {
    console.error('Toggle category status error:', error);
    res.status(500).json({ message: 'Erreur lors du changement de statut' });
  }
});

module.exports = router;
