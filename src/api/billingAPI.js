// billingAPI.js - HTTP API functions for billing management
import { apiClient } from '../utils/apiClient';

export const billingAPI = {
  getAll: async () => {
    try {
      return await apiClient.get('/billing');
    } catch (error) {
      console.error('Error fetching billing records:', error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      return await apiClient.get(`/billing/${id}`);
    } catch (error) {
      console.error('Error fetching billing record:', error);
      return null;
    }
  },

  create: async (billingData) => {
    try {
      return await apiClient.post('/billing', billingData);
    } catch (error) {
      console.error('Error creating billing record:', error);
      return null;
    }
  },

  update: async (id, billingData) => {
    try {
      return await apiClient.put(`/billing/${id}`, billingData);
    } catch (error) {
      console.error('Error updating billing record:', error);
      return null;
    }
  },

  delete: async (id) => {
    try {
      return await apiClient.delete(`/billing/${id}`);
    } catch (error) {
      console.error('Error deleting billing record:', error);
      return false;
    }
  }
};