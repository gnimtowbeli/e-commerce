import api from './api';

const productService = {
  // Récupérer tous les produits
  getProducts: async (params = {}) => {
    try {
      const response = await api.get('/products', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      throw error;
    }
  },

  // Récupérer un produit par ID
  getProduct: async (id) => {
    try {
      const response = await api.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du produit:', error);
      throw error;
    }
  },

  // Rechercher des produits
  searchProducts: async (query) => {
    try {
      const response = await api.get('/products', {
        params: { search: query }
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la recherche des produits:', error);
      throw error;
    }
  },

  // Ajouter un produit
  createProduct: async (productData) => {
    try {
      const response = await api.post('/products', productData);
      console.log('Create product response:', productData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du produit:', error);
      throw error;
    }
  },

  // Mettre à jour un produit
  updateProduct: async (id, productData) => {
    try {
      const response = await api.put(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du produit:', error);
      throw error;
    }
  },

  // Supprimer un produit
  deleteProduct: async (id) => {
    try {
      const response = await api.delete(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression du produit:', error);
      throw error;
    }
  },

};

export { productService };