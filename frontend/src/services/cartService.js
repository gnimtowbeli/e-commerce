import api from './api';

export const cartService = {
  getCart: async (userId) => {
    const response = await api.get(`/cart/${userId}`);
    return response.data;
  },

  addToCart: async (userId, productId, quantity) => {
    const response = await api.post(`/cart/${userId}/items`, {
      productId,
      quantity
    });
    return response.data;
  },

  updateCartItem: async (itemId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, { quantity });
    return response.data;
  },

  removeFromCart: async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data;
  },

  clearCart: async (userId) => {
    const response = await api.delete(`/cart/${userId}`);
    return response.data;
  }
};
