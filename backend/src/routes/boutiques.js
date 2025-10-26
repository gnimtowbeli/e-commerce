const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { body } = require('express-validator');
const { canCreateBoutique, checkSubscriptionLimits } = require('../utils/subscriptionLimits');



//const { body, param, validationResult } = require('express-validator');// validation des champs


const router = express.Router();



// Get all boutiques
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, quartier, specialty } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      isActive: true,
      isSuspended: false
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (quartier) {
      where.quartier = { contains: quartier, mode: 'insensitive' };
    }

    if (specialty) {
      where.specialties = { has: specialty };
    }

    const boutiques = await prisma.boutique.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            profilePhoto: true
          }
        },
        products: {
          where: {
            isActive: true,
            isAvailable: true
          },
          select: {
            id: true,
            name: true,
            price: true,
            images: true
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
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get single boutique
router.get('/:id', async (req, res) => {
  try {
    const boutique = await prisma.boutique.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            name: true,
            profilePhoto: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!boutique) {
      return res.status(404).json({ message: 'Boutique not found' });
    }

    res.json(boutique);
  } catch (error) {
    console.error('Get boutique error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});


// Update boutique (Vendor only)
router.put('/:id', validate([
  body('name').exists({ checkFalsy: true }).isString().withMessage("Nom requis"),
  //body('email').exists({ checkFalsy: true }).isEmail().withMessage("Email requis et valide"),
  body('phone').exists().isMobilePhone().withMessage("Téléphone invalide"),
  body('quartier').exists({ checkFalsy: true }).isString().withMessage("Quartier requis")

  ]), async (req, res) => {
    console.log("entree methode update boutique");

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
            profilePhoto: true
          } 
        }
      }
    });

    res.json(boutique);
  } catch (error) {
    console.error('Update boutique error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create boutique (Vendor only)
router.post('/', authenticateToken, 
    validate([
  body('name').exists({ checkFalsy: true }).isString().withMessage("Nom requis"),
  //body('email').exists({ checkFalsy: true }).isEmail().withMessage("Email requis et valide"),
  body('phone').optional().isMobilePhone().withMessage("Téléphone invalide"),
  body('quartier').exists({ checkFalsy: true }).isString().withMessage("Quartier requis")
  ]), async (req, res) => {
    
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
      logo,
      isActive
    } = req.body;

    // Vérifier que l'utilisateur est un vendeur ou admin
    if (req.user.role !== 'VENDOR' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Seuls les vendeurs peuvent créer des boutiques.' });
    }

    // Vérifier les limites d'abonnement pour les vendeurs
    if (req.user.role === 'VENDOR') {
      try {
        console.log('Vérification des limites de boutiques pour le vendeur:', req.user.userId);
        const limits = await canCreateBoutique(req.user.userId);
        console.log('Limites de boutiques récupérées:', limits);
        
        if (!limits.canCreate) {
          console.log('Limite de boutiques atteinte, blocage de la création');
          return res.status(403).json({ 
            message: `Limite de boutiques atteinte. Vous avez ${limits.currentBoutiques}/${limits.maxBoutiques} boutiques avec votre abonnement "${limits.formuleIntitule}".`,
            limits: {
              current: limits.currentBoutiques,
              max: limits.maxBoutiques,
              remaining: limits.remainingBoutiques,
              formule: limits.formuleIntitule
            }
          });
        }
        console.log('Limites de boutiques OK, création autorisée');
      } catch (limitError) {
        console.error('Erreur lors de la vérification des limites de boutiques:', limitError);
        // En cas d'erreur, on continue sans vérifier les limites
        console.log('Continuation sans vérification des limites de boutiques');
      }
    }
    // Générer un code de référence unique pour chaque boutique
    const generateUniqueReferenceCode = async () => {
      let code;
      let isUnique = false;
      
      while (!isUnique) {
        // Générer un code unique avec timestamp et partie de l'ID utilisateur
        const timestamp = Date.now().toString().slice(-6);
        const userIdPart = req.user.userId.slice(-4).toUpperCase();
        code = `REF-${userIdPart}-${timestamp}`;
        
        // Vérifier si ce code existe déjà
        const existingBoutique = await prisma.boutique.findUnique({
          where: { assignedReferenceCode: code }
        });
        
        isUnique = !existingBoutique;
      }
      
      return code;
    };

    const uniqueReferenceCode = await generateUniqueReferenceCode();
    
    // Déterminer la valeur d'isActive selon le rôle
    const isActiveValue = req.user.role === 'ADMIN' ? (isActive !== undefined ? isActive : true) : false;
    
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
        logo,
        vendorId: req.user.userId,
        assignedReferenceCode: uniqueReferenceCode,
        isActive: isActiveValue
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

    res.status(201).json(boutique);
  } catch (error) {
    console.error('Create boutique error:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la boutique' });
  }
});

// Update boutique (Vendor only)
router.put('/:id' , async (req, res) => {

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
      logo,
      isActive
    } = req.body;

    // Vérifier que la boutique appartient au vendeur ou que l'utilisateur est admin
    const existingBoutique = await prisma.boutique.findUnique({
      where: { id: req.params.id }
    });

    if (!existingBoutique) {
      return res.status(404).json({ message: 'Boutique non trouvée' });
    }

    if (existingBoutique.vendorId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez modifier que vos propres boutiques.' });
    }

    // Déterminer la valeur d'isActive selon le rôle
    const isActiveValue = req.user.role === 'ADMIN' ? (isActive !== undefined ? isActive : existingBoutique.isActive) : false;
    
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
        logo,
        isActive: isActiveValue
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

    res.json(boutique);
  } catch (error) {
    console.error('Update boutique error:', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour de la boutique' });
  }
});

// Delete boutique (Vendor only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que la boutique appartient au vendeur ou que l'utilisateur est admin
    const existingBoutique = await prisma.boutique.findUnique({
      where: { id: req.params.id }
    });

    if (!existingBoutique) {
      return res.status(404).json({ message: 'Boutique non trouvée' });
    }

    if (existingBoutique.vendorId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Vous ne pouvez supprimer que vos propres boutiques.' });
    }

    await prisma.boutique.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Boutique supprimée avec succès' });
  } catch (error) {
    console.error('Delete boutique error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la boutique' });
  }
});

// Recupere le nombre de boutique par vendeur(Vendor only)
router.get('/count/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier si l'id n'est pas null
    if(!req.params.id){
      return res.status(400).json({ message: 'ID du vendeur requis' });
    }

    // Requette pour recureper le nombre de boutique par vendeur
    const boutiqueCount = await prisma.boutique.count({
      where: {
        vendorId: req.params.id
      }
    });
    return res.status(200).json({ boutiqueCount });

  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du nombre de boutique' });
  }
});

// Récupérer toutes les boutiques d'un vendeur
router.get('/vendor/:vendorId', authenticateToken, async (req, res) => {
  try {
    const { vendorId } = req.params;

    // Vérifier que l'utilisateur peut accéder aux boutiques de ce vendeur
    if (req.user.role !== 'ADMIN' && req.user.userId !== vendorId) {
      return res.status(403).json({ message: 'Accès refusé' });
    }

    const boutiques = await prisma.boutique.findMany({
      where: {
        vendorId: vendorId
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            profilePhoto: true
          }
        },
        products: {
          select: {
            id: true,
            name: true,
            isActive: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json({ boutiques });

  } catch (error) {
    console.error('Get vendor boutiques error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des boutiques du vendeur' });
  }
});

// Get subscription limits for vendor
router.get('/limits', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un vendeur
    if (req.user.role !== 'VENDOR') {
      return res.status(403).json({ message: 'Accès refusé. Seuls les vendeurs peuvent consulter leurs limites.' });
    }

    const limits = await checkSubscriptionLimits(req.user.userId);
    
    res.json({
      success: true,
      limits: {
        hasActiveSubscription: limits.hasActiveSubscription,
        maxBoutiques: limits.maxBoutiques,
        maxProduits: limits.maxProduits,
        currentBoutiques: limits.currentBoutiques,
        currentProduits: limits.currentProduits,
        remainingBoutiques: limits.maxBoutiques - limits.currentBoutiques,
        remainingProduits: limits.maxProduits - limits.currentProduits,
        formuleIntitule: limits.formuleIntitule,
        subscriptionId: limits.subscriptionId
      }
    });
  } catch (error) {
    console.error('Get subscription limits error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des limites d\'abonnement' });
  }
});

// Get nombre de boutique d'un vendeur
router.get('/count/:vendorId', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est un vendeur
    if (req.user.role !== 'VENDOR') {
      return res.status(403).json({ message: 'Accès refusé. Seuls les vendeurs peuvent consulter leurs limites.' });
    }
    console.log('Get nombre de boutique :');
    const boutiqueCount = await prisma.boutique.count({
      where: {
        vendorId: req.params.vendorId
      }
    });
    return res.status(200).json({ boutiqueCount }); 
  } catch (error) {
    console.error('Get nombre de boutique d\'un vendeur error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération du nombre de boutique d\'un vendeur' });
  }
});

module.exports = router;
