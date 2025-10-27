const express = require('express');
const prisma = require('../lib/prisma');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// === ROUTES POUR LES FORMULES D'ABONNEMENT ===

// GET /api/formules - Récupérer toutes les formules d'abonnement
router.get('/', async (req, res) => {
  console.log("entre api recuperation formules abonnement")
  try {
    const { statut, search } = req.query;
    
    let whereClause = {};
    
    // Filtrer par statut si fourni
    if (statut !== undefined) {
      whereClause.statut = statut === 'true';
    }
    
    // Recherche par libellé ou description
    if (search) {
      whereClause.OR = [
        { libelle: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const formules = await prisma.formuleAbonnement.findMany({
      where: whereClause,
      orderBy: { dateCreation: 'desc' }
    });
    
    res.json({
      success: true,
      data: formules,
      count: formules.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des formules:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des formules d\'abonnement'
    });
  }
});

// GET /api/formules/:id - Récupérer une formule d'abonnement par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const formule = await prisma.formuleAbonnement.findUnique({
      where: { id }
    });
    
    if (!formule) {
      return res.status(404).json({
        success: false,
        message: 'Formule d\'abonnement non trouvée'
      });
    }
    
    res.json({
      success: true,
      data: formule
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la formule:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la formule d\'abonnement'
    });
  }
});

// POST /api/formules - Créer une nouvelle formule d'abonnement (ADMIN seulement)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent créer des formules d\'abonnement.'
      });
    }

    const { code, libelle, description, prix, statut = true } = req.body;
    
    // Validation des données
    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Le code est obligatoire'
      });
    }

    if (!libelle || !libelle.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Le libellé est obligatoire'
      });
    }
    
    if (prix === undefined || prix === null || prix < 0) {
      return res.status(400).json({
        success: false,
        message: 'Le prix doit être un nombre positif'
      });
    }
    
    // Vérifier si une formule avec le même code existe déjà
    const existingFormuleByCode = await prisma.formuleAbonnement.findFirst({
      where: { code: { equals: code.trim(), mode: 'insensitive' } }
    });
    
    if (existingFormuleByCode) {
      return res.status(409).json({
        success: false,
        message: 'Une formule avec ce code existe déjà'
      });
    }

    // Vérifier si une formule avec le même libellé existe déjà
    const existingFormuleByLibelle = await prisma.formuleAbonnement.findFirst({
      where: { libelle: { equals: libelle.trim(), mode: 'insensitive' } }
    });
    
    if (existingFormuleByLibelle) {
      return res.status(409).json({
        success: false,
        message: 'Une formule avec ce libellé existe déjà'
      });
    }
    
    const nouvelleFormule = await prisma.formuleAbonnement.create({
      data: {
        code: code.trim(),
        libelle: libelle.trim(),
        description: description?.trim() || null,
        prix: parseFloat(prix),
        statut: Boolean(statut)
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Formule d\'abonnement créée avec succès',
      data: nouvelleFormule
    });
  } catch (error) {
    console.error('Erreur lors de la création de la formule:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la formule d\'abonnement'
    });
  }
});

// PUT /api/formules/:id - Mettre à jour une formule d'abonnement (ADMIN seulement)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent modifier des formules d\'abonnement.'
      });
    }

    const { id } = req.params;
    const { code, libelle, description, prix, statut } = req.body;
    
    // Vérifier si la formule existe
    const existingFormule = await prisma.formuleAbonnement.findUnique({
      where: { id }
    });
    
    if (!existingFormule) {
      return res.status(404).json({
        success: false,
        message: 'Formule d\'abonnement non trouvée'
      });
    }
    
    // Validation des données
    if (code !== undefined && (!code || !code.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Le code ne peut pas être vide'
      });
    }

    if (libelle !== undefined && (!libelle || !libelle.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Le libellé ne peut pas être vide'
      });
    }
    
    if (prix !== undefined && (prix < 0 || isNaN(prix))) {
      return res.status(400).json({
        success: false,
        message: 'Le prix doit être un nombre positif'
      });
    }
    
    // Vérifier l'unicité du code si modifié
    if (code && code.trim() !== existingFormule.code) {
      const duplicateFormuleByCode = await prisma.formuleAbonnement.findFirst({
        where: { 
          code: { equals: code.trim(), mode: 'insensitive' },
          id: { not: id }
        }
      });
      
      if (duplicateFormuleByCode) {
        return res.status(409).json({
          success: false,
          message: 'Une formule avec ce code existe déjà'
        });
      }
    }

    // Vérifier l'unicité du libellé si modifié
    if (libelle && libelle.trim() !== existingFormule.libelle) {
      const duplicateFormuleByLibelle = await prisma.formuleAbonnement.findFirst({
        where: { 
          libelle: { equals: libelle.trim(), mode: 'insensitive' },
          id: { not: id }
        }
      });
      
      if (duplicateFormuleByLibelle) {
        return res.status(409).json({
          success: false,
          message: 'Une formule avec ce libellé existe déjà'
        });
      }
    }
    
    // Préparer les données à mettre à jour
    const updateData = {};
    if (code !== undefined) updateData.code = code.trim();
    if (libelle !== undefined) updateData.libelle = libelle.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (prix !== undefined) updateData.prix = parseFloat(prix);
    if (statut !== undefined) updateData.statut = Boolean(statut);
    
    const formuleMiseAJour = await prisma.formuleAbonnement.update({
      where: { id },
      data: updateData
    });
    
    res.json({
      success: true,
      message: 'Formule d\'abonnement mise à jour avec succès',
      data: formuleMiseAJour
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la formule:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la formule d\'abonnement'
    });
  }
});

// DELETE /api/formules/:id - Supprimer une formule d'abonnement (ADMIN seulement)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent supprimer des formules d\'abonnement.'
      });
    }

    const { id } = req.params;
    
    // Vérifier si la formule existe
    const existingFormule = await prisma.formuleAbonnement.findUnique({
      where: { id }
    });
    
    if (!existingFormule) {
      return res.status(404).json({
        success: false,
        message: 'Formule d\'abonnement non trouvée'
      });
    }
    
    await prisma.formuleAbonnement.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Formule d\'abonnement supprimée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la formule:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la formule d\'abonnement'
    });
  }
});

// PATCH /api/formules/:id/toggle-statut - Basculer le statut d'une formule (ADMIN seulement)
router.patch('/:id/toggle-statut', authenticateToken, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Seuls les administrateurs peuvent modifier le statut des formules d\'abonnement.'
      });
    }

    const { id } = req.params;
    
    const existingFormule = await prisma.formuleAbonnement.findUnique({
      where: { id }
    });
    
    if (!existingFormule) {
      return res.status(404).json({
        success: false,
        message: 'Formule d\'abonnement non trouvée'
      });
    }
    
    const formuleMiseAJour = await prisma.formuleAbonnement.update({
      where: { id },
      data: { statut: !existingFormule.statut }
    });
    
    res.json({
      success: true,
      message: `Formule d'abonnement ${formuleMiseAJour.statut ? 'activée' : 'désactivée'} avec succès`,
      data: formuleMiseAJour
    });
  } catch (error) {
    console.error('Erreur lors du basculement du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du basculement du statut de la formule'
    });
  }
});

// GET /api/formules/actives - Récupérer uniquement les formules actives
router.get('/actives', async (req, res) => {
  try {
    const formulesActives = await prisma.formuleAbonnement.findMany({
      where: { statut: true },
      orderBy: { prix: 'asc' }
    });
    
    res.json({
      success: true,
      data: formulesActives,
      count: formulesActives.length
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des formules actives:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des formules actives'
    });
  }
});

module.exports = router;
