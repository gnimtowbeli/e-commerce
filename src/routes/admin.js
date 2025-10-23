const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const { uploadLogo, uploadProductImages, uploadAdImage, handleUploadError } = require('../middleware/upload');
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

// === GESTION DES UTILISATEURS ===

// Obtenir tous les utilisateurs
router.get('/users', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, isBlocked, isApproved } = req.query;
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
    where.isApproved = true;
    where.isBlocked = false;
    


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
    const { page = 1, limit = 10, search, isActive, quartier, vendorId } = req.query;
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
    if (vendorId) where.vendorId = vendorId;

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
      vendorId,
      logo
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

    // Vérifier la limite de boutiques (4 maximum)
    const existingBoutiquesCount = await prisma.boutique.count({
      where: { vendorId }
    });

    if (existingBoutiquesCount >= 2) {
      return res.status(400).json({ 
        message: 'Ce vendeur a déjà atteint la limite de 4 boutiques maximum.' 
      });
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
        logo: logo || null,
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
            id: true,
            name: true,
            vendorId: true,
            user: {
              select: {
                id: true,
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
        boutique: {
          select: {
            id: true,
            name: true,
            vendorId: true,
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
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

// === GESTION DES LOGOS DE BOUTIQUES ===

// Upload d'un logo de boutique
router.post('/boutiques/upload-logo', requireAdmin, uploadLogo, handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier fourni' });
    }

    // Construire l'URL du fichier avec l'URL complète du backend
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    const logoUrl = `${baseUrl}/logoBoutique/${req.file.filename}`;
    
    res.json({
      message: 'Logo uploadé avec succès',
      logoUrl: logoUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload du logo' });
  }
});

// Supprimer un logo de boutique
router.delete('/boutiques/logo/:filename', requireAdmin, async (req, res) => {
  try {
    const { filename } = req.params;
    const logoPath = path.join(__dirname, '../../logoBoutique', filename);
    
    // Vérifier si le fichier existe
    if (fs.existsSync(logoPath)) {
      fs.unlinkSync(logoPath);
      res.json({ message: 'Logo supprimé avec succès' });
    } else {
      res.status(404).json({ message: 'Logo non trouvé' });
    }
  } catch (error) {
    console.error('Delete logo error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du logo' });
  }
});

// Nettoyer les logos orphelins (non utilisés dans la base de données)
router.post('/boutiques/cleanup-logos', requireAdmin, async (req, res) => {
  try {
    const logoDir = path.join(__dirname, '../../logoBoutique');
    
    // Récupérer tous les logos utilisés dans la base de données
    const boutiques = await prisma.boutique.findMany({
      select: { logo: true }
    });
    
    const usedLogos = new Set();
    boutiques.forEach(boutique => {
      if (boutique.logo) {
        const filename = path.basename(boutique.logo);
        usedLogos.add(filename);
      }
    });
    
    // Lire tous les fichiers dans le dossier logoBoutique
    const files = fs.readdirSync(logoDir);
    let deletedCount = 0;
    
    files.forEach(file => {
      if (!usedLogos.has(file)) {
        const filePath = path.join(logoDir, file);
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
        } catch (err) {
          console.error(`Erreur lors de la suppression de ${file}:`, err);
        }
      }
    });
    
    res.json({
      message: `Nettoyage terminé. ${deletedCount} fichiers orphelins supprimés.`
    });
  } catch (error) {
    console.error('Cleanup logos error:', error);
    res.status(500).json({ message: 'Erreur lors du nettoyage des logos' });
  }
});

// === GESTION DES IMAGES DE PRODUITS ===

// Upload d'images de produit (1-3 images)
router.post('/products/upload-images', requireAdmin, uploadProductImages, handleUploadError, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Aucune image fournie' });
    }

    if (req.files.length > 3) {
      return res.status(400).json({ message: 'Maximum 3 images autorisées' });
    }

    // Construire les URLs des fichiers
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    const imageUrls = req.files.map(file => `${baseUrl}/imageProduit/${file.filename}`);
    
    res.json({
      message: 'Images uploadées avec succès',
      imageUrls: imageUrls,
      filenames: req.files.map(file => file.filename)
    });
  } catch (error) {
    console.error('Upload product images error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload des images' });
  }
});

// Supprimer une image de produit
router.delete('/products/image/:filename', requireAdmin, async (req, res) => {
  try {
    const { filename } = req.params;
    const imagePath = path.join(__dirname, '../../imageProduit', filename);
    
    // Vérifier si le fichier existe
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      res.json({ message: 'Image supprimée avec succès' });
    } else {
      res.status(404).json({ message: 'Image non trouvée' });
    }
  } catch (error) {
    console.error('Delete product image error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'image' });
  }
});

// Nettoyer les images de produits orphelines
router.post('/products/cleanup-images', requireAdmin, async (req, res) => {
  try {
    const imageDir = path.join(__dirname, '../../imageProduit');
    
    // Récupérer toutes les images utilisées dans la base de données
    const products = await prisma.product.findMany({
      select: { images: true }
    });
    
    const usedImages = new Set();
    products.forEach(product => {
      if (product.images && Array.isArray(product.images)) {
        product.images.forEach(imageUrl => {
          const filename = path.basename(imageUrl);
          usedImages.add(filename);
        });
      }
    });
    
    // Lire tous les fichiers dans le dossier imageProduit
    const files = fs.readdirSync(imageDir);
    let deletedCount = 0;
    
    files.forEach(file => {
      if (!usedImages.has(file)) {
        const filePath = path.join(imageDir, file);
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
        } catch (err) {
          console.error(`Erreur lors de la suppression de ${file}:`, err);
        }
      }
    });
    
    res.json({
      message: `Nettoyage terminé. ${deletedCount} fichiers orphelins supprimés.`
    });
  } catch (error) {
    console.error('Cleanup product images error:', error);
    res.status(500).json({ message: 'Erreur lors du nettoyage des images' });
  }
});

// ==================== UPLOAD D'IMAGES D'ANNONCES ====================

// Upload d'image d'annonce
router.post('/ads/upload-image', requireAdmin, uploadAdImage, handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucune image fournie' });
    }

    // Construire l'URL de l'image
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    const imageUrl = `${baseUrl}/imgAnnonce/${req.file.filename}`;

    res.json({ 
      message: 'Image uploadée avec succès', 
      imageUrl: imageUrl, 
      filename: req.file.filename 
    });
  } catch (error) {
    console.error('Upload ad image error:', error);
    res.status(500).json({ message: 'Erreur lors de l\'upload de l\'image' });
  }
});

// Supprimer une image d'annonce
router.delete('/ads/image/:filename', requireAdmin, async (req, res) => {
  try {
    const filename = req.params.filename;
    const imagePath = path.join(__dirname, '../../imgAnnonce', filename);
    
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      res.json({ message: 'Image supprimée avec succès' });
    } else {
      res.status(404).json({ message: 'Image non trouvée' });
    }
  } catch (error) {
    console.error('Delete ad image error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'image' });
  }
});

// Nettoyer les images d'annonces orphelines
router.post('/ads/cleanup-images', requireAdmin, async (req, res) => {
  try {
    const ads = await prisma.ad.findMany({
      select: { imageUrl: true }
    });

    const usedImages = new Set();
    ads.forEach(ad => {
      if (ad.imageUrl) {
        const filename = ad.imageUrl.split('/').pop();
        usedImages.add(filename);
      }
    });

    const imgAnnonceDir = path.join(__dirname, '../../imgAnnonce');
    const files = fs.readdirSync(imgAnnonceDir);
    
    let deletedCount = 0;
    files.forEach(file => {
      if (!usedImages.has(file)) {
        const filePath = path.join(imgAnnonceDir, file);
        fs.unlinkSync(filePath);
        deletedCount++;
      }
    });

    res.json({ 
      message: `${deletedCount} images orphelines supprimées`,
      deletedCount 
    });
  } catch (error) {
    console.error('Cleanup ad images error:', error);
    res.status(500).json({ message: 'Erreur lors du nettoyage des images' });
  }
});

// ==================== GESTION DES ANNONCES ====================

// Obtenir toutes les annonces (admin seulement)
router.get('/ads', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, isActive, search } = req.query;
    const skip = (page - 1) * limit;

    let where = {};
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const ads = await prisma.ad.findMany({
      where,
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.ad.count({ where });

    res.json({
      ads,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get ads error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des annonces' });
  }
});

// Obtenir une annonce par ID
router.get('/ads/:id', requireAdmin, async (req, res) => {
  try {
    const ad = await prisma.ad.findUnique({
      where: { id: req.params.id }
    });

    if (!ad) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }

    res.json(ad);
  } catch (error) {
    console.error('Get ad error:', error);
    res.status(500).json({ message: 'Erreur lors du chargement de l\'annonce' });
  }
});

// Créer une annonce
router.post('/ads', requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      imageUrl,
      targetUrl,
      startDate,
      endDate,
      isActive = true
    } = req.body;

    // Validation des champs requis
    if (!title || !imageUrl) {
      return res.status(400).json({ message: 'Le titre et l\'image sont requis' });
    }

    const ad = await prisma.ad.create({
      data: {
        title,
        description,
        imageUrl,
        targetUrl,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        isActive
      }
    });

    res.status(201).json(ad);
  } catch (error) {
    console.error('Create ad error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de l\'annonce' });
  }
});

// Modifier une annonce
router.put('/ads/:id', requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      imageUrl,
      targetUrl,
      startDate,
      endDate,
      isActive
    } = req.body;

    const ad = await prisma.ad.update({
      where: { id: req.params.id },
      data: {
        title,
        description,
        imageUrl,
        targetUrl,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : null,
        isActive,
        updatedAt: new Date()
      }
    });

    res.json(ad);
  } catch (error) {
    console.error('Update ad error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'annonce' });
  }
});

// Supprimer une annonce
router.delete('/ads/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.ad.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Annonce supprimée avec succès' });
  } catch (error) {
    console.error('Delete ad error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'annonce' });
  }
});

// Activer/Désactiver une annonce
router.patch('/ads/:id/toggle', requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const ad = await prisma.ad.update({
      where: { id: req.params.id },
      data: { isActive }
    });

    res.json(ad);
  } catch (error) {
    console.error('Toggle ad status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut de l\'annonce' });
  }
});

module.exports = router;
