import { apiClient } from '../utils/apiClient';

export const advocatesAPI = {
  getAll: async () => {
    try {
      return await apiClient.get('/advocates');
    } catch (error) {
      console.error('Error fetching advocates:', error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      return await apiClient.get(`/advocates/${id}`);
    } catch (error) {
      console.error('Error fetching advocate:', error);
      return null;
    }
  },

  create: async (advocateData) => {
    try {
      return await apiClient.post('/advocates', advocateData);
    } catch (error) {
      console.error('Error creating advocate:', error);
      throw error;
    }
  },

  update: async (id, advocateData) => {
    try {
      return await apiClient.put(`/advocates/${id}`, advocateData);
    } catch (error) {
      console.error('Error updating advocate:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      return await apiClient.delete(`/advocates/${id}`);
    } catch (error) {
      console.error('Error deleting advocate:', error);
      throw error;
    }
  }
};
