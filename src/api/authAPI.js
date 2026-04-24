import { apiClient } from '../utils/apiClient';

export const authAPI = {
  login(credentials) {
    return apiClient.post('/auth/login', credentials);
  },

  signup(payload) {
    return apiClient.post('/auth/signup', payload);
  },

  me() {
    return apiClient.get('/auth/me');
  },

  logout() {
    return apiClient.post('/auth/logout', {});
  },

  changePassword(payload) {
    return apiClient.post('/auth/change-password', payload);
  }
};
