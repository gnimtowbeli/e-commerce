const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// === ROUTES POUR LES ABONNEMENTS UTILISATEUR ===

// GET /api/abonnements - Récupérer tous les abonnements utilisateur
router.get('/', async (req, res) => {
  try {
    const { statut, search, userId, formuleId } = req.query;
    
    let whereClause = {};
    
    // Filtrer par statut si fourni
    if (statut) {
      whereClause.statut = statut;
    }
    
    // Filtrer par utilisateur si fourni
    if (userId) {
      whereClause.utilisateurId = userId;
    }
    
    // Filtrer par formule si fourni
    if (formuleId) {
      whereClause.formuleId = formuleId;
    }
    
    // Recherche par nom d'utilisateur ou libellé de formule
    if (search) {
      whereClause.OR = [
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { formule: { libelle: { contains: search, mode: 'insensitive' } } }
      ];
    }
    
    const abonnements = await prisma.abonnementUtilisateur.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      },
      orderBy: { dateDebut: 'desc' }
    });
    
    res.json({
      success: true,
      data: abonnements,
      count: abonnements.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des abonnements:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des abonnements utilisateur'
    });
  }
});

// GET /api/abonnements/:id - Récupérer un abonnement par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const abonnement = await prisma.abonnementUtilisateur.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      }
    });
    
    if (!abonnement) {
      return res.status(404).json({
        success: false,
        message: 'Abonnement non trouvé'
      });
    }
    
    res.json({
      success: true,
      data: abonnement
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'abonnement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'abonnement'
    });
  }
});

// POST /api/abonnements - Créer un nouvel abonnement utilisateur (ADMIN seulement)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent créer des abonnements utilisateur.'
      });
    }

    const { utilisateurId, formuleId, dateDebut, dateFin, statut = 'actif' } = req.body;
    
    // Validation des données
    if (!utilisateurId || !formuleId) {
      return res.status(400).json({
        success: false,
        message: 'L\'utilisateur et la formule sont obligatoires'
      });
    }

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: utilisateurId }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Vérifier que la formule existe et est active
    const formule = await prisma.formuleAbonnement.findUnique({
      where: { id: formuleId }
    });
    
    if (!formule) {
      return res.status(404).json({
        success: false,
        message: 'Formule d\'abonnement non trouvée'
      });
    }

    if (!formule.statut) {
      return res.status(400).json({
        success: false,
        message: 'La formule d\'abonnement n\'est pas active'
      });
    }

    // Vérifier s'il existe déjà un abonnement actif pour cet utilisateur
    const existingAbonnement = await prisma.abonnementUtilisateur.findFirst({
      where: {
        utilisateurId,
        statut: 'actif'
      }
    });

    if (existingAbonnement) {
      return res.status(409).json({
        success: false,
        message: 'Cet utilisateur a déjà un abonnement actif'
      });
    }

    const nouvelAbonnement = await prisma.abonnementUtilisateur.create({
      data: {
        utilisateurId,
        formuleId,
        dateDebut: dateDebut ? new Date(dateDebut) : new Date(),
        dateFin: dateFin ? new Date(dateFin) : null,
        statut
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Abonnement utilisateur créé avec succès',
      data: nouvelAbonnement
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'abonnement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'abonnement utilisateur'
    });
  }
});

// PUT /api/abonnements/:id - Mettre à jour un abonnement utilisateur (ADMIN seulement)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent modifier des abonnements utilisateur.'
      });
    }

    const { id } = req.params;
    const { utilisateurId, formuleId, dateDebut, dateFin, statut } = req.body;
    
    // Vérifier si l'abonnement existe
    const existingAbonnement = await prisma.abonnementUtilisateur.findUnique({
      where: { id }
    });
    
    if (!existingAbonnement) {
      return res.status(404).json({
        success: false,
        message: 'Abonnement utilisateur non trouvé'
      });
    }

    // Validation des données
    if (utilisateurId !== undefined && !utilisateurId) {
      return res.status(400).json({
        success: false,
        message: 'L\'utilisateur ne peut pas être vide'
      });
    }

    if (formuleId !== undefined && !formuleId) {
      return res.status(400).json({
        success: false,
        message: 'La formule ne peut pas être vide'
      });
    }

    // Vérifier que l'utilisateur existe si modifié
    if (utilisateurId && utilisateurId !== existingAbonnement.utilisateurId) {
      const user = await prisma.user.findUnique({
        where: { id: utilisateurId }
      });
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Utilisateur non trouvé'
        });
      }
    }

    // Vérifier que la formule existe si modifiée
    if (formuleId && formuleId !== existingAbonnement.formuleId) {
      const formule = await prisma.formuleAbonnement.findUnique({
        where: { id: formuleId }
      });
      
      if (!formule) {
        return res.status(404).json({
          success: false,
          message: 'Formule d\'abonnement non trouvée'
        });
      }
    }

    // Préparer les données à mettre à jour
    const updateData = {};
    if (utilisateurId !== undefined) updateData.utilisateurId = utilisateurId;
    if (formuleId !== undefined) updateData.formuleId = formuleId;
    if (dateDebut !== undefined) updateData.dateDebut = new Date(dateDebut);
    if (dateFin !== undefined) updateData.dateFin = dateFin ? new Date(dateFin) : null;
    if (statut !== undefined) updateData.statut = statut;
    
    const abonnementMiseAJour = await prisma.abonnementUtilisateur.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      message: 'Abonnement utilisateur mis à jour avec succès',
      data: abonnementMiseAJour
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'abonnement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'abonnement utilisateur'
    });
  }
});

// DELETE /api/abonnements/:id - Supprimer un abonnement utilisateur (ADMIN seulement)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent supprimer des abonnements utilisateur.'
      });
    }

    const { id } = req.params;
    
    // Vérifier si l'abonnement existe
    const existingAbonnement = await prisma.abonnementUtilisateur.findUnique({
      where: { id }
    });
    
    if (!existingAbonnement) {
      return res.status(404).json({
        success: false,
        message: 'Abonnement utilisateur non trouvé'
      });
    }
    
    await prisma.abonnementUtilisateur.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Abonnement utilisateur supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'abonnement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'abonnement utilisateur'
    });
  }
});

// PATCH /api/abonnements/:id/toggle-statut - Basculer le statut d'un abonnement (ADMIN seulement)
router.patch('/:id/toggle-statut', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent modifier le statut des abonnements utilisateur.'
      });
    }

    const { id } = req.params;
    
    const existingAbonnement = await prisma.abonnementUtilisateur.findUnique({
      where: { id }
    });
    
    if (!existingAbonnement) {
      return res.status(404).json({
        success: false,
        message: 'Abonnement utilisateur non trouvé'
      });
    }
    
    const nouveauStatut = existingAbonnement.statut === 'actif' ? 'inactif' : 'actif';
    
    const abonnementMiseAJour = await prisma.abonnementUtilisateur.update({
      where: { id },
      data: { statut: nouveauStatut },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      message: `Abonnement utilisateur ${nouveauStatut === 'actif' ? 'activé' : 'désactivé'} avec succès`,
      data: abonnementMiseAJour
    });
  } catch (error) {
    console.error('Erreur lors du basculement du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du basculement du statut de l\'abonnement'
    });
  }
});

// GET /api/abonnements/utilisateur/:userId - Récupérer les abonnements d'un utilisateur spécifique
router.get('/utilisateur/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const abonnements = await prisma.abonnementUtilisateur.findMany({
      where: { utilisateurId: userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      },
      orderBy: { dateDebut: 'desc' }
    });
    
    res.json({
      success: true,
      data: abonnements,
      count: abonnements.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des abonnements de l\'utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des abonnements de l\'utilisateur'
    });
  }
});

// GET /api/abonnements/actifs - Récupérer uniquement les abonnements actifs
router.get('/actifs', async (req, res) => {
  try {
    const abonnementsActifs = await prisma.abonnementUtilisateur.findMany({
      where: { statut: 'actif' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        },
        formule: {
          select: {
            id: true,
            code: true,
            libelle: true,
            prix: true,
            statut: true
          }
        }
      },
      orderBy: { dateDebut: 'desc' }
    });
    
    res.json({
      success: true,
      data: abonnementsActifs,
      count: abonnementsActifs.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des abonnements actifs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des abonnements actifs'
    });
  }
});

module.exports = router;
