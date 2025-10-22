const prisma = require('../lib/prisma');

const DEFAULT_MAX_BOUTIQUES = 2;
const DEFAULT_MAX_PRODUITS = 5;

/**
 * Récupère l'abonnement actif d'un vendeur et ses limites.
 * Si aucun abonnement actif, retourne les limites par défaut.
 * @param {string} userId - L'ID de l'utilisateur (vendeur).
 * @returns {Promise<Object>} Un objet contenant les limites et les compteurs actuels.
 */
const checkSubscriptionLimits = async (userId) => {
  let maxBoutiques = DEFAULT_MAX_BOUTIQUES;
  let maxProduits = DEFAULT_MAX_PRODUITS;
  let formuleIntitule = 'Aucun abonnement actif';
  let hasActiveSubscription = false;
  let subscriptionId = null;

  try {
    const activeSubscription = await prisma.$queryRawUnsafe(`
      SELECT 
        au.id,
        au.user_id,
        au.formule_abonnement_id,
        au.statut,
        fa.nombre_boutique,
        fa.nombre_produit,
        fa.intitule as formule_intitule
      FROM abonnement_utilisateur au
      JOIN formule_abonnement fa ON au.formule_abonnement_id = fa.id
      WHERE au.user_id = $1 AND au.statut = TRUE AND fa.statut = TRUE
      ORDER BY au.date_fin DESC
      LIMIT 1
    `, userId);

    // Si pas d'abonnement actif, utiliser les limites par défaut
    if (activeSubscription.length === 0) {
      console.log('Aucun abonnement actif trouvé pour l\'utilisateur:', userId);
      
      // Compter les boutiques et produits actuels même sans abonnement
      const boutiqueCount = await prisma.boutique.count({
        where: {
          vendorId: userId,
          isActive: true
        }
      });

      const productCount = await prisma.product.count({
        where: {
          boutique: {
            vendorId: userId
          },
          isActive: true
        }
      });

      console.log('Limites par défaut - Boutiques:', boutiqueCount, '/2, Produits:', productCount, '/5');
      
      return {
        hasActiveSubscription: false,
        maxBoutiques: 2,
        maxProduits: 5,
        currentBoutiques: boutiqueCount,
        currentProduits: productCount,
        remainingBoutiques: 2 - boutiqueCount,
        remainingProduits: 5 - productCount,
        formuleIntitule: 'Limite par défaut (sans abonnement)',
        subscriptionId: null
      };
    }

    const subscription = activeSubscription[0];

    // Compter les boutiques actuelles du vendeur
    const boutiqueCount = await prisma.boutique.count({
      where: {
        vendorId: userId,
        isActive: true
      }
    });

    // Compter les produits actuels du vendeur
    const productCount = await prisma.product.count({
      where: {
        boutique: {
          vendorId: userId
        },
        isActive: true
      }
    });

    return {
      hasActiveSubscription: true,
      maxBoutiques: subscription.nombre_boutique,
      maxProduits: subscription.nombre_produit,
      currentBoutiques: boutiqueCount,
      currentProduits: productCount,
      remainingBoutiques: subscription.nombre_boutique - boutiqueCount,
      remainingProduits: subscription.nombre_produit - productCount,
      formuleIntitule: subscription.formule_intitule,
      subscriptionId: subscription.id
    };
  } catch (error) {
    console.error('Erreur lors de la vérification des limites d\'abonnement:', error);
    // En cas d'erreur, retourner les limites par défaut
    return {
      hasActiveSubscription: false,
      maxBoutiques: DEFAULT_MAX_BOUTIQUES,
      maxProduits: DEFAULT_MAX_PRODUITS,
      currentBoutiques: await prisma.boutique.count({ where: { vendorId: userId, isActive: true } }),
      currentProduits: await prisma.product.count({ where: { boutique: { vendorId: userId }, isActive: true } }),
      remainingBoutiques: DEFAULT_MAX_BOUTIQUES - (await prisma.boutique.count({ where: { vendorId: userId, isActive: true } })),
      remainingProduits: DEFAULT_MAX_PRODUITS - (await prisma.product.count({ where: { boutique: { vendorId: userId }, isActive: true } })),
      formuleIntitule: 'Erreur de chargement des limites',
      subscriptionId: null
    };
  }
};

/**
 * Vérifie si un vendeur peut créer une nouvelle boutique.
 * @param {string} userId - L'ID de l'utilisateur (vendeur).
 * @returns {Promise<Object>} Un objet indiquant si la création est possible et les détails des limites.
 */
const canCreateBoutique = async (userId) => {
  const limits = await checkSubscriptionLimits(userId);
  return {
    canCreate: limits.currentBoutiques < limits.maxBoutiques,
    ...limits
  };
};

/**
 * Vérifie si un vendeur peut créer un nouveau produit.
 * @param {string} userId - L'ID de l'utilisateur (vendeur).
 * @returns {Promise<Object>} Un objet indiquant si la création est possible et les détails des limites.
 */
const canCreateProductInBoutique = async (userId, boutiqueId) => {
  console.log('=== DEBUG canCreateProductInBoutique ===');
  console.log('Recherche de la boutique:', boutiqueId, 'pour le vendeur:', userId);
  
  // Vérifier que la boutique appartient au vendeur ET qu'elle est active
  const boutique = await prisma.boutique.findFirst({
    where: {
      id: boutiqueId,
      vendorId: userId,
      isActive: true
    }
  });

  console.log('Boutique trouvée:', boutique ? 'OUI' : 'NON');
  if (boutique) {
    console.log('Détails de la boutique:', {
      id: boutique.id,
      name: boutique.name,
      vendorId: boutique.vendorId,
      isActive: boutique.isActive
    });
  }

  if (!boutique) {
    // Vérifier si la boutique existe mais n'est pas active
    const boutiqueInactive = await prisma.boutique.findFirst({
      where: {
        id: boutiqueId,
        vendorId: userId
      }
    });
    
    if (boutiqueInactive) {
      console.log('Boutique trouvée mais inactive:', {
        id: boutiqueInactive.id,
        name: boutiqueInactive.name,
        isActive: boutiqueInactive.isActive
      });
      return {
        canCreate: false,
        error: 'Boutique inactive. Veuillez activer la boutique avant de créer des produits.',
        boutiqueName: boutiqueInactive.name
      };
    } else {
      console.log('Boutique non trouvée du tout');
      return {
        canCreate: false,
        error: 'Boutique non trouvée'
      };
    }
  }

  const limits = await checkSubscriptionLimits(userId);
  
  return {
    canCreate: limits.currentProduits < limits.maxProduits,
    currentProduits: limits.currentProduits,
    maxProduits: limits.maxProduits,
    remainingProduits: limits.remainingProduits,
    hasActiveSubscription: limits.hasActiveSubscription,
    formuleIntitule: limits.formuleIntitule,
    boutiqueName: boutique.name
  };
};

module.exports = {
  checkSubscriptionLimits,
  canCreateBoutique,
  canCreateProductInBoutique
};
