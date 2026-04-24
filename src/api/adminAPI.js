import { apiClient } from '../utils/apiClient';

export const adminAPI = {
  getUsers() {
    return apiClient.get('/users');
  },

  createUser(payload) {
    return apiClient.post('/users', payload);
  },

  updateUser(id, payload) {
    return apiClient.put(`/users/${id}`, payload);
  },

  resetUserPassword(id, payload) {
    return apiClient.post(`/users/${id}/reset-password`, payload);
  },

  deleteUser(id) {
    return apiClient.delete(`/users/${id}`);
  },

  getSummaryReport() {
    return apiClient.get('/reports/summary');
  },

  exportSystem() {
    return apiClient.get('/system/export');
  },

  createBackup() {
    return apiClient.post('/system/backup', {});
  }
};
