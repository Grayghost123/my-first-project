// tasksAPI.js - HTTP API functions for tasks management
import { apiClient } from '../utils/apiClient';

export const tasksAPI = {
  getAll: async () => {
    try {
      return await apiClient.get('/tasks');
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      return await apiClient.get(`/tasks/${id}`);
    } catch (error) {
      console.error('Error fetching task:', error);
      return null;
    }
  },

  create: async (taskData) => {
    try {
      return await apiClient.post('/tasks', taskData);
    } catch (error) {
      console.error('Error creating task:', error);
      return null;
    }
  },

  update: async (id, taskData) => {
    try {
      return await apiClient.put(`/tasks/${id}`, taskData);
    } catch (error) {
      console.error('Error updating task:', error);
      return null;
    }
  },

  delete: async (id) => {
    try {
      return await apiClient.delete(`/tasks/${id}`);
    } catch (error) {
      console.error('Error deleting task:', error);
      return false;
    }
  }
};