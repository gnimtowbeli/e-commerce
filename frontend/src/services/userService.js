import api from './api';

const userService = {
  // Mettre à jour le profil utilisateur
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error);
      throw error;
    }
  },

  // Récupérer le profil utilisateur
  getProfile: async () => {
    try {
      const response = await api.get('/users/profile');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      throw error;
    }
  },

  // Changer la photo de profil
  updateProfilePhoto: async (photoData) => {
    try {
      const response = await api.put('/users/profile/photo', { profilePhoto: photoData });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la photo:', error);
      throw error;
    }
  }
};

export default userService;
