import api from './api';

const abonnementUtilisateurService = {
  // Récupérer tous les abonnements utilisateur
  getAbonnements: async (params = {}) => {
    try {
      const { statut, search, userId, formuleId } = params;
      const queryParams = new URLSearchParams();
      
      if (statut) queryParams.append('statut', statut);
      if (search) queryParams.append('search', search);
      if (userId) queryParams.append('userId', userId);
      if (formuleId) queryParams.append('formuleId', formuleId);
      
      const response = await api.get(`/abonnements?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements:', error);
      throw error;
    }
  },

  // Récupérer tous les abonnements actifs
  getAbonnementsActifs: async () => {
    try {
      const response = await api.get('/abonnements/actifs');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements actifs:', error);
      throw error;
    }
  },

  // Récupérer un abonnement par ID
  getAbonnementById: async (id) => {
    try {
      const response = await api.get(`/abonnements/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'abonnement:', error);
      throw error;
    }
  },

  // Récupérer les abonnements d'un utilisateur spécifique
  getAbonnementsByUser: async (userId) => {
    try {
      const response = await api.get(`/abonnements/utilisateur/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements de l\'utilisateur:', error);
      throw error;
    }
  },

  // Créer un nouvel abonnement utilisateur
  createAbonnement: async (abonnementData) => {
    try {
      const response = await api.post('/abonnements', abonnementData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'abonnement:', error);
      throw error;
    }
  },

  // Modifier un abonnement utilisateur
  updateAbonnement: async (id, abonnementData) => {
    try {
      const response = await api.put(`/abonnements/${id}`, abonnementData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification de l\'abonnement:', error);
      throw error;
    }
  },

  // Supprimer un abonnement utilisateur
  deleteAbonnement: async (id) => {
    try {
      const response = await api.delete(`/abonnements/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'abonnement:', error);
      throw error;
    }
  },

  // Basculer le statut d'un abonnement utilisateur (actif/inactif)
  toggleAbonnementStatus: async (id) => {
    try {
      const response = await api.patch(`/abonnements/${id}/toggle-statut`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors du basculement du statut de l\'abonnement:', error);
      throw error;
    }
  },

  // Rechercher des abonnements par utilisateur ou formule
  searchAbonnements: async (searchTerm) => {
    try {
      const response = await api.get('/abonnements', {
        params: { search: searchTerm }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la recherche des abonnements:', error);
      throw error;
    }
  },

  // Filtrer les abonnements par statut
  getAbonnementsByStatus: async (statut) => {
    try {
      const response = await api.get('/abonnements', {
        params: { statut: statut }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements par statut:', error);
      throw error;
    }
  },

  // Obtenir les statistiques des abonnements
  getAbonnementStats: async () => {
    try {
      const [allAbonnements, activeAbonnements] = await Promise.all([
        api.get('/abonnements'),
        api.get('/abonnements/actifs')
      ]);

      return {
        total: allAbonnements.data.count || 0,
        actifs: activeAbonnements.data.count || 0,
        inactifs: (allAbonnements.data.count || 0) - (activeAbonnements.data.count || 0)
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques des abonnements:', error);
      throw error;
    }
  },

  // Valider les données d'un abonnement avant envoi
  validateAbonnementData: (abonnementData) => {
    const errors = [];

    if (!abonnementData.utilisateurId || !abonnementData.utilisateurId.trim()) {
      errors.push('L\'utilisateur est obligatoire');
    }

    if (!abonnementData.formuleId || !abonnementData.formuleId.trim()) {
      errors.push('La formule est obligatoire');
    }

    if (abonnementData.dateDebut && isNaN(new Date(abonnementData.dateDebut).getTime())) {
      errors.push('La date de début doit être une date valide');
    }

    if (abonnementData.dateFin && isNaN(new Date(abonnementData.dateFin).getTime())) {
      errors.push('La date de fin doit être une date valide');
    }

    if (abonnementData.dateDebut && abonnementData.dateFin) {
      const dateDebut = new Date(abonnementData.dateDebut);
      const dateFin = new Date(abonnementData.dateFin);
      if (dateFin <= dateDebut) {
        errors.push('La date de fin doit être postérieure à la date de début');
      }
    }

    if (abonnementData.statut && !['actif', 'inactif', 'expire'].includes(abonnementData.statut)) {
      errors.push('Le statut doit être actif, inactif ou expire');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Formater les données d'un abonnement pour l'affichage
  formatAbonnementForDisplay: (abonnement) => {
    return {
      ...abonnement,
      dateDebutFormatted: new Date(abonnement.dateDebut).toLocaleDateString('fr-FR'),
      dateFinFormatted: abonnement.dateFin ? new Date(abonnement.dateFin).toLocaleDateString('fr-FR') : 'Non définie',
      statutText: abonnement.statut === 'actif' ? 'Actif' : abonnement.statut === 'inactif' ? 'Inactif' : 'Expiré',
      statutClass: abonnement.statut === 'actif' ? 'success' : abonnement.statut === 'inactif' ? 'warning' : 'error',
      prixFormatted: abonnement.formule?.prix ? new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF'
      }).format(abonnement.formule.prix) : 'Non défini',
      dureeAbonnement: abonnement.dateFin ? 
        Math.ceil((new Date(abonnement.dateFin) - new Date(abonnement.dateDebut)) / (1000 * 60 * 60 * 24)) + ' jours' : 
        'Durée illimitée'
    };
  },

  // Vérifier si un abonnement est expiré
  isAbonnementExpired: (abonnement) => {
    if (!abonnement.dateFin) return false;
    return new Date(abonnement.dateFin) < new Date();
  },

  // Calculer les jours restants d'un abonnement
  getDaysRemaining: (abonnement) => {
    if (!abonnement.dateFin) return null;
    const now = new Date();
    const dateFin = new Date(abonnement.dateFin);
    const diffTime = dateFin - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
};

export default abonnementUtilisateurService;
