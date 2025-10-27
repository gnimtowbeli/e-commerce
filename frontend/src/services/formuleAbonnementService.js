import api from './api';

const formuleAbonnementService = {
  // Récupérer toutes les formules d'abonnement
  getFormules: async (params = {}) => {
    try {
      const { statut, search } = params;
      const queryParams = new URLSearchParams();
      
      if (statut !== undefined) queryParams.append('statut', statut);
      if (search) queryParams.append('search', search);
      
      const response = await api.get(`/formules?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des formules:', error);
      throw error;
    }
  },

  // Récupérer toutes les formules d'abonnement actives
  getFormulesActives: async () => {
    try {
      const response = await api.get('/formules/actives');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des formules actives:', error);
      throw error;
    }
  },

  // Récupérer une formule d'abonnement par ID
  getFormuleById: async (id) => {
    try {
      const response = await api.get(`/formules/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la formule:', error);
      throw error;
    }
  },

  // Créer une nouvelle formule d'abonnement
  createFormule: async (formuleData) => {
    try {
      const response = await api.post('/formules', formuleData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la formule:', error);
      throw error;
    }
  },

  // Modifier une formule d'abonnement
  updateFormule: async (id, formuleData) => {
    try {
      const response = await api.put(`/formules/${id}`, formuleData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification de la formule:', error);
      throw error;
    }
  },

  // Supprimer une formule d'abonnement
  deleteFormule: async (id) => {
    try {
      const response = await api.delete(`/formules/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de la formule:', error);
      throw error;
    }
  },

  // Basculer le statut d'une formule d'abonnement (actif/inactif)
  toggleFormuleStatus: async (id) => {
    try {
      const response = await api.patch(`/formules/${id}/toggle-statut`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors du basculement du statut de la formule:', error);
      throw error;
    }
  },

  // Rechercher des formules par libellé ou description
  searchFormules: async (searchTerm) => {
    try {
      const response = await api.get('/formules', {
        params: { search: searchTerm }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la recherche des formules:', error);
      throw error;
    }
  },

  // Filtrer les formules par statut
  getFormulesByStatus: async (statut) => {
    try {
      const response = await api.get('/formules', {
        params: { statut: statut }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des formules par statut:', error);
      throw error;
    }
  },

  // Obtenir les statistiques des formules
  getFormuleStats: async () => {
    try {
      const [allFormules, activeFormules] = await Promise.all([
        api.get('/formules'),
        api.get('/formules/actives')
      ]);

      return {
        total: allFormules.data.count || 0,
        actives: activeFormules.data.count || 0,
        inactives: (allFormules.data.count || 0) - (activeFormules.data.count || 0)
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques des formules:', error);
      throw error;
    }
  },

  // Valider les données d'une formule avant envoi
  validateFormuleData: (formuleData) => {
    const errors = [];

    if (!formuleData.code || !formuleData.code.trim()) {
      errors.push('Le code est obligatoire');
    }

    if (!formuleData.libelle || !formuleData.libelle.trim()) {
      errors.push('Le libellé est obligatoire');
    }

    if (formuleData.prix === undefined || formuleData.prix === null || formuleData.prix < 0) {
      errors.push('Le prix doit être un nombre positif');
    }

    if (formuleData.nombreProduit === undefined || formuleData.nombreProduit === null || formuleData.nombreProduit < 0) {
      errors.push('Le nombre de produits doit être un nombre positif');
    }

    if (formuleData.code && formuleData.code.trim().length < 2) {
      errors.push('Le code doit contenir au moins 2 caractères');
    }

    if (formuleData.libelle && formuleData.libelle.trim().length < 3) {
      errors.push('Le libellé doit contenir au moins 3 caractères');
    }

    if (formuleData.description && formuleData.description.length > 500) {
      errors.push('La description ne peut pas dépasser 500 caractères');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Formater les données d'une formule pour l'affichage
  formatFormuleForDisplay: (formule) => {
    return {
      ...formule,
      prixFormatted: new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF'
      }).format(formule.prix),
      statutText: formule.statut ? 'Actif' : 'Inactif',
      statutClass: formule.statut ? 'success' : 'danger',
      dateCreationFormatted: new Date(formule.dateCreation).toLocaleDateString('fr-FR'),
      dateModificationFormatted: new Date(formule.dateModification).toLocaleDateString('fr-FR')
    };
  }
};

export default formuleAbonnementService;
