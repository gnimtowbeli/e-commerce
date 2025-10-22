import api from './api';

export const authService = {
  login: async (identifier, password) => {
    // L'identifier peut être un email ou un téléphone
    const response = await api.post('/auth/login', { 
      identifier, 
      password 
    });
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('user') || 'null');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};
