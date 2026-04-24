import { apiClient } from '../utils/apiClient';

export const casesAPI = {
  getAll: async () => {
    try {
      return await apiClient.get('/cases');
    } catch (error) {
      console.error('Error fetching cases:', error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      return await apiClient.get(`/cases/${id}`);
    } catch (error) {
      console.error('Error fetching case:', error);
      return null;
    }
  },

  create: async (caseData) => {
    try {
      return await apiClient.post('/cases', caseData);
    } catch (error) {
      console.error('Error creating case:', error);
      throw error;
    }
  },

  update: async (id, caseData) => {
    try {
      return await apiClient.put(`/cases/${id}`, caseData);
    } catch (error) {
      console.error('Error updating case:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      return await apiClient.delete(`/cases/${id}`);
    } catch (error) {
      console.error('Error deleting case:', error);
      throw error;
    }
  },

  getRecentCases: async (limit = 5) => {
    try {
      return await apiClient.get(`/cases/recent?limit=${limit}`);
    } catch (error) {
      console.error('Error fetching recent cases:', error);
      return [];
    }
  },

  addUpdate: async (id, payload) => {
    try {
      return await apiClient.post(`/cases/${id}/updates`, payload);
    } catch (error) {
      console.error('Error adding case update:', error);
      throw error;
    }
  },

  uploadDocument: async (id, payload) => {
    try {
      return await apiClient.post(`/cases/${id}/documents`, payload);
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  },

  deleteDocument: async (caseId, documentId) => {
    try {
      return await apiClient.delete(`/cases/${caseId}/documents/${documentId}`);
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }
};
