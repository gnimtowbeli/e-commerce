const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Obtenir toutes les catégories actives (route publique)
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.categorie.findMany({
      where: { statut: 'ACTIF' },
      orderBy: { libelle: 'asc' },
      select: {
        id: true,
        code: true,
        libelle: true,
        _count: {
          select: {
            products: {
              where: { isActive: true }
            }
          }
        }
      }
    });

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des catégories' });
  }
});

// Obtenir une catégorie par code (route publique)
router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    
    const category = await prisma.categorie.findUnique({
      where: { 
        code,
        statut: 'ACTIF'
      },
      include: {
        products: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            images: true,
            stockQuantity: true,
            boutique: {
              select: {
                id: true,
                name: true,
                address: true,
                quartier: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée' });
    }

    res.json(category);
  } catch (error) {
    console.error('Get category by code error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la catégorie' });
  }
});

// Obtenir les produits d'une catégorie avec pagination
router.get('/:code/products', async (req, res) => {
  try {
    const { code } = req.params;
    const { page = 1, limit = 12, sort = 'newest' } = req.query;
    const skip = (page - 1) * limit;

    // Vérifier que la catégorie existe
    const category = await prisma.categorie.findUnique({
      where: { 
        code,
        statut: 'ACTIF'
      }
    });

    if (!category) {
      return res.status(404).json({ message: 'Catégorie non trouvée' });
    }

    // Options de tri
    let orderBy = {};
    switch (sort) {
      case 'price_asc':
        orderBy = { price: 'asc' };
        break;
      case 'price_desc':
        orderBy = { price: 'desc' };
        break;
      case 'name':
        orderBy = { name: 'asc' };
        break;
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' };
        break;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: {
          categorieId: category.id,
          isActive: true
        },
        include: {
          boutique: {
            select: {
              id: true,
              name: true,
              address: true,
              quartier: true,
              logo: true
            }
          }
        },
        orderBy,
        skip: parseInt(skip),
        take: parseInt(limit)
      }),
      prisma.product.count({
        where: {
          categorieId: category.id,
          isActive: true
        }
      })
    ]);

    res.json({
      category: {
        id: category.id,
        code: category.code,
        libelle: category.libelle
      },
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get category products error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des produits' });
  }
});

module.exports = router;