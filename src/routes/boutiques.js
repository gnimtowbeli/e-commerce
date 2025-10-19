const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');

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

// Create boutique (Vendor only)
router.post('/', async (req, res) => {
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
      specialties 
    } = req.body;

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
        vendorId: req.user.id,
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
            profilePhoto: true
          }
        }
      }
    });

    res.status(201).json(boutique);
  } catch (error) {
    console.error('Create boutique error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update boutique (Vendor only)
router.put('/:id', async (req, res) => {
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
router.post('/', authenticateToken, async (req, res) => {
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

    // Vérifier que l'utilisateur est un vendeur ou admin
    if (req.user.role !== 'VENDOR' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Seuls les vendeurs peuvent créer des boutiques.' });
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
        logo,
        vendorId: req.user.userId,
        assignedReferenceCode: `REF-${req.user.userId.slice(-6).toUpperCase()}`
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
router.put('/:id', authenticateToken, async (req, res) => {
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

module.exports = router;
