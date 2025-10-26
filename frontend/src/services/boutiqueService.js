import api from './api';

const boutiqueService = {
  // Récupérer toutes les boutiques
  getBoutiques: async (params = {}) => {
    try {
      const response = await api.get('/boutiques', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des boutiques:', error);
      throw error;
    }
  },

  // Récupérer une boutique par ID
  getBoutique: async (id) => {
    try {
      const response = await api.get(`/boutiques/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la boutique:', error);
      throw error;
    }
  },

  // Rechercher des boutiques
  searchBoutiques: async (query) => {
    try {
      const response = await api.get('/boutiques', {
        params: { search: query }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la recherche des boutiques:', error);
      throw error;
    }
  },

  // Récupérer les produits d'une boutique
  getBoutiqueProducts: async (boutiqueId) => {
    try {
      const response = await api.get('/products', {
        params: { boutiqueId }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des produits de la boutique:', error);
      throw error;
    }    

  },

  // Récupérer la boutique en fonction de l'id
  getBoutiqueById : async (id) => {
    try {
      const response = await api.get(`/boutiques/${id}`);
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la récupération de la boutique :", error);
      throw error;
    }
  },
  
  // Créer une nouvelle boutique
  createBoutique: async (idUser,data) => {
    try{
      console.log(" data data data :", data)
      const response = await api.post('/boutiques', data);
      return response.data;
    } catch(error){
      console.error("Erreur lors de la cration d'une  boutique:", error);
      throw error;
    }
    
  },

  // Modifier une  boutique
  updateBoutique: async (boutiqueId, data) => {
    console.log(" data data data :", data)
  try {
    const response = await api.put(`/boutiques/${boutiqueId}`, data);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la boutique:', error);
    throw error;
  }
},


deleteBoutique: async (id) => {
    try{
      const response = await api.delete(`/boutiques/${id}`);
      return response.data;
    } catch(error){
      console.error('Erreur lors de la suppression de la boutique:', error);
      throw error;
    }
  },

  // Récupérer le nombre de boutiques par vendeur
  countBoutiqueByVendorId: async (id) => {
    try {
      const response = await api.get(`/boutiques/count/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du nombre de boutique par vendeur:', error);
      throw error;
    }
  },

  // Récupérer toutes les boutiques d'un vendeur
  getBoutiquesByVendorId: async (vendorId) => {
    try {
      const response = await api.get(`/boutiques/vendor/${vendorId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des boutiques du vendeur:', error);
      throw error;
    }
  },
  

  // Récupérer les statistiques complètes d'un vendeur (nombre + détails)
  getVendorStats: async (vendorId) => {
    try {
      const [countResponse, boutiquesResponse] = await Promise.all([
        api.get(`/boutiques/count/${vendorId}`),
        api.get(`/boutiques/vendor/${vendorId}`)
      ]);
      
      return {
        count: countResponse.data.boutiqueCount,
        boutiques: boutiquesResponse.data.boutiques
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques du vendeur:', error);
      throw error;
    }
  },

  // Get subscription limits for vendor
  getSubscriptionLimits: async () => {
    try {
      const response = await api.get('/boutiques/limits');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des limites d\'abonnement:', error);
      throw error;
    }
  }
};

export default boutiqueService;
