const express = require('express');
const prisma = require('../lib/prisma');

const router = express.Router();

// Obtenir toutes les catégories actives (route publique)
router.get('/actif', async (req, res) => {
  try {
    const categories = await prisma.categorie.findMany({
      where: { statut: true },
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
    console.error('Get categories actives error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des catégories actives' });
  }
});


// Obtenir toutes les catégories (actives et inactives) - route admin
router.get('/all', async (req, res) => {
  try {
    console.log('Get all categories');

    const categories = await prisma.categorie.findMany({
      select: {
        id: true,
        code: true,
        libelle: true
      }
    });

    res.json(categories);
  } catch (error) {
    console.error('Get all categories error:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de toutes les catégories' });
  }
});



//  Obtenir une catégorie par code (route publique)
router.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;

    const category = await prisma.categorie.findFirst({
      where: {
        code,
        statut: true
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


//  Obtenir les produits d'une catégorie avec pagination
router.get('/:code/products', async (req, res) => {
  try {
    const { code } = req.params;
    const { page = 1, limit = 12, sort = 'newest' } = req.query;
    const skip = (page - 1) * limit;

    // Vérifier que la catégorie existe
    const category = await prisma.categorie.findFirst({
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

// Créer une nouvelle catégorie
router.post('/', async (req, res) => {
  try {
    const { code, libelle, statut = true } = req.body;

    // Validation des données
    if (!code || !libelle) {
      return res.status(400).json({ 
        message: 'Le code et le libellé sont obligatoires' 
      });
    }

    // Vérifier si le code existe déjà
    const existingCategory = await prisma.categorie.findUnique({
      where: { code }
    });

    if (existingCategory) {
      return res.status(400).json({ 
        message: 'Une catégorie avec ce code existe déjà' 
      });
    }

    // Créer la catégorie
    const category = await prisma.categorie.create({
      data: {
        code,
        libelle,
        statut: Boolean(statut)
      },
      select: {
        id: true,
        code: true,
        libelle: true,
        statut: true,
        createdAt: true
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

// Modifier une catégorie
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { code, libelle, statut } = req.body;

    // Validation des données
    if (!code || !libelle) {
      return res.status(400).json({ 
        message: 'Le code et le libellé sont obligatoires' 
      });
    }

    // Vérifier si la catégorie existe
    const existingCategory = await prisma.categorie.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({ 
        message: 'Catégorie non trouvée' 
      });
    }

    // Vérifier si le nouveau code existe déjà (sauf pour la catégorie actuelle)
    if (code !== existingCategory.code) {
      const codeExists = await prisma.categorie.findUnique({
        where: { code }
      });

      if (codeExists) {
        return res.status(400).json({ 
          message: 'Une catégorie avec ce code existe déjà' 
        });
      }
    }

    // Mettre à jour la catégorie
    const updatedCategory = await prisma.categorie.update({
      where: { id },
      data: {
        code,
        libelle,
        statut: statut !== undefined ? Boolean(statut) : existingCategory.statut
      },
      select: {
        id: true,
        code: true,
        libelle: true,
        statut: true,
        updatedAt: true
      }
    });

    res.json({
      message: 'Catégorie modifiée avec succès',
      category: updatedCategory
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de la catégorie' });
  }
});

const hasProducts = async (categorieId) => {
  try {
    const count = await prisma.product.count({
      where: {
        categorieId: categorieId
      }
    });
    console.log('Count produit by categorieId:', categorieId, count);
    return count > 0;
  } catch (error) {
    console.error('Erreur lors de la vérification des produits:', error);
    throw error;
  }
};


//Supprimer une catégorie 
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si la catégorie existe
    const existingCategory = await prisma.categorie.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({ 
        message: 'Catégorie non trouvée' 
      });
    }
    
    // Vérifier s'il y a des produits associés
    const productCount = await prisma.product.count({
      where: { categorieId: id }
    });

    if (productCount > 0) {
      console.log('Impossible de supprimer cette catégorie car elle contient des produits');
      return res.status(400).json({ 
        message: 'Impossible de supprimer cette catégorie car elle contient des produits' 
      });
    }

    // Supprimer la catégorie
    await prisma.categorie.delete({
      where: { id }
    });

    res.json({
      message: 'Catégorie supprimée avec succès'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la catégorie' });
  }
});


// Activer/Désactiver une catégorie
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si la catégorie existe
    const existingCategory = await prisma.categorie.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({ 
        message: 'Catégorie non trouvée' 
      });
    }

    // Basculer le statut
    const updatedCategory = await prisma.categorie.update({
      where: { id },
      data: {
        statut: !existingCategory.statut
      },
      select: {
        id: true,
        code: true,
        libelle: true,
        statut: true,
        updatedAt: true
      }
    });

    res.json({
      message: `Catégorie ${updatedCategory.statut ? 'activée' : 'désactivée'} avec succès`,
      category: updatedCategory
    });
  } catch (error) {
    console.error('Toggle category status error:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du statut' });
  }
});

module.exports = router;
