import api from './api';

export const adminService = {
  // === GESTION DES UTILISATEURS ===
  
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUser: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  blockUser: async (id, isBlocked) => {
    const response = await api.patch(`/admin/users/${id}/block`, { isBlocked });
    return response.data;
  },

  // === GESTION DES BOUTIQUES ===
  
  getBoutiques: async (params = {}) => {
    const response = await api.get('/admin/boutiques', { params });
    return response.data;
  },

  getBoutique: async (id) => {
    const response = await api.get(`/admin/boutiques/${id}`);
    return response.data;
  },

  createBoutique: async (boutiqueData) => {
    const response = await api.post('/admin/boutiques', boutiqueData);
    return response.data;
  },

  updateBoutique: async (id, boutiqueData) => {
    const response = await api.put(`/admin/boutiques/${id}`, boutiqueData);
    return response.data;
  },

  updateBoutiqueStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/boutiques/${id}/status`, { isActive });
    return response.data;
  },

  // === GESTION DES PRODUITS ===
  
  getProducts: async (params = {}) => {
    const response = await api.get('/admin/products', { params });
    return response.data;
  },

  getProduct: async (id) => {
    const response = await api.get(`/admin/products/${id}`);
    return response.data;
  },

  createProduct: async (productData) => {
    // S'assurer que les champs correspondent au backend
    const formattedData = {
      ...productData,
      stockQuantity: productData.stock || 0,
      images: productData.images || [],
      category: productData.category || '',
      isActive: productData.isActive !== false
    };
    const response = await api.post('/admin/products', formattedData);
    return response.data;
  },

  updateProduct: async (id, productData) => {
    // S'assurer que les champs correspondent au backend
    const formattedData = {
      ...productData,
      stockQuantity: productData.stock || 0,
      images: productData.images || [],
      category: productData.category || '',
      isActive: productData.isActive !== false
    };
    const response = await api.put(`/admin/products/${id}`, formattedData);
    return response.data;
  },

  updateProductStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/products/${id}/status`, { isActive });
    return response.data;
  },

  // === STATISTIQUES ===
  
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  }
};
