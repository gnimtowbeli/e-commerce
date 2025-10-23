const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Route de test
// router.get('/test', (req, res) => {
//   res.json({ message: 'Annonces API is working!' });
// });

// ==================== ROUTES PUBLIQUES POUR LES ANNONCES ====================

// Récupérer toutes les annonces actives (accessible sans authentification)
router.get('/', async (req, res) => {
  try {
    const { limit = 50, search } = req.query;
    
    let where = {
      isActive: true
    };
    
    // Filtrage par recherche si fourni
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const ads = await prisma.ad.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit)
    });

    res.json({ ads });
  } catch (error) {
    console.error('Error fetching public ads:', error);
    res.status(500).json({ message: 'Erreur lors du chargement des annonces' });
  }
});

// Récupérer une annonce par ID (accessible sans authentification)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const ad = await prisma.ad.findUnique({
      where: {
        id,
        isActive: true
      }
    });

    if (!ad) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }

    res.json({ ad });
  } catch (error) {
    console.error('Error fetching ad:', error);
    res.status(500).json({ message: 'Erreur lors du chargement de l\'annonce' });
  }
});

module.exports = router;
