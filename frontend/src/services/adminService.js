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

  // === GESTION DES LOGOS DE BOUTIQUES ===
  
  uploadBoutiqueLogo: async (logoFile) => {
    const formData = new FormData();
    formData.append('logo', logoFile);
    
    const response = await api.post('/admin/boutiques/upload-logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteBoutiqueLogo: async (filename) => {
    const response = await api.delete(`/admin/boutiques/logo/${filename}`);
    return response.data;
  },

  cleanupBoutiqueLogos: async () => {
    const response = await api.post('/admin/boutiques/cleanup-logos');
    return response.data;
  },

  // === GESTION DES IMAGES DE PRODUITS ===
  
  uploadProductImages: async (imageFiles) => {
    const formData = new FormData();
    imageFiles.forEach((file, index) => {
      formData.append('images', file);
    });
    
    const response = await api.post('/admin/products/upload-images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteProductImage: async (filename) => {
    const response = await api.delete(`/admin/products/image/${filename}`);
    return response.data;
  },

  cleanupProductImages: async () => {
    const response = await api.post('/admin/products/cleanup-images');
    return response.data;
  },

  // === GESTION DES ANNONCES ===
  
  getAds: async (params = {}) => {
    const response = await api.get('/admin/ads', { params });
    return response.data;
  },

  getAd: async (id) => {
    const response = await api.get(`/admin/ads/${id}`);
    return response.data;
  },

  createAd: async (adData) => {
    const response = await api.post('/admin/ads', adData);
    return response.data;
  },

  updateAd: async (id, adData) => {
    const response = await api.put(`/admin/ads/${id}`, adData);
    return response.data;
  },

  deleteAd: async (id) => {
    const response = await api.delete(`/admin/ads/${id}`);
    return response.data;
  },

  toggleAdStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/ads/${id}/toggle`, { isActive });
    return response.data;
  },

  // === GESTION DES IMAGES D'ANNONCES ===
  
  uploadAdImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    const response = await api.post('/admin/ads/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteAdImage: async (filename) => {
    const response = await api.delete(`/admin/ads/image/${filename}`);
    return response.data;
  },

  cleanupAdImages: async () => {
    const response = await api.post('/admin/ads/cleanup-images');
    return response.data;
  },

  // === STATISTIQUES ===
  
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  }
};
