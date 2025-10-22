import api from './api';

const subscriptionService = {
  // === GESTION DES FORMULES D'ABONNEMENT ===

  // Récupérer toutes les formules d'abonnement
  getSubscriptionPlans: async (params = {}) => {
    try {
      const response = await api.get('/admin/subscription-plans', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des formules d\'abonnement:', error);
      throw error;
    }
  },

  // Créer une formule d'abonnement
  createSubscriptionPlan: async (planData) => {
    try {
      const response = await api.post('/admin/subscription-plans', planData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la formule d\'abonnement:', error);
      throw error;
    }
  },

  // Modifier une formule d'abonnement
  updateSubscriptionPlan: async (id, planData) => {
    try {
      const response = await api.put(`/admin/subscription-plans/${id}`, planData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification de la formule d\'abonnement:', error);
      throw error;
    }
  },

  // Supprimer une formule d'abonnement
  deleteSubscriptionPlan: async (id) => {
    try {
      const response = await api.delete(`/admin/subscription-plans/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de la formule d\'abonnement:', error);
      throw error;
    }
  },

  // === GESTION DES ABONNEMENTS UTILISATEURS ===

  // Récupérer tous les abonnements
  getSubscriptions: async (params = {}) => {
    try {
      const response = await api.get('/admin/subscriptions', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des abonnements:', error);
      throw error;
    }
  },

  // Attribuer un abonnement à un utilisateur
  createSubscription: async (subscriptionData) => {
    try {
      const response = await api.post('/admin/subscriptions', subscriptionData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'attribution de l\'abonnement:', error);
      throw error;
    }
  },

  // Modifier le statut d'un abonnement
  updateSubscriptionStatus: async (id, statut) => {
    try {
      const response = await api.patch(`/admin/subscriptions/${id}/status`, { statut });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification du statut de l\'abonnement:', error);
      throw error;
    }
  },

  // Modifier un abonnement
  updateSubscription: async (id, subscriptionData) => {
    try {
      const response = await api.put(`/admin/subscriptions/${id}`, subscriptionData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la modification de l\'abonnement:', error);
      throw error;
    }
  },

  // Supprimer un abonnement
  deleteSubscription: async (id) => {
    try {
      const response = await api.delete(`/admin/subscriptions/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'abonnement:', error);
      throw error;
    }
  }
};

export { subscriptionService };
