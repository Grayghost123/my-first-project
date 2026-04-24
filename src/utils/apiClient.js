import { API_BASE_URL } from '../lib/constants';
import { getStoredAuth, setStoredAuth } from '../lib/auth';

const buildHeaders = (headers = {}, isJson = true) => {
  const session = getStoredAuth();
  const nextHeaders = { ...headers };

  if (isJson && !nextHeaders['Content-Type']) {
    nextHeaders['Content-Type'] = 'application/json';
  }

  if (session?.token) {
    nextHeaders['x-session-token'] = session.token;
  }

  return nextHeaders;
};

const handleResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      setStoredAuth(null);
    }
    throw new Error(payload.error || `HTTP ${response.status}`);
  }

  return payload;
};

export const apiClient = {
  async get(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: buildHeaders({}, false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('GET error:', error);
      throw error;
    }
  },

  async post(endpoint, data) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(data)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('POST error:', error);
      throw error;
    }
  },

  async put(endpoint, data) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'PUT',
        headers: buildHeaders(),
        body: JSON.stringify(data)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('PUT error:', error);
      throw error;
    }
  },

  async delete(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: buildHeaders({}, false)
      });
      return await handleResponse(response);
    } catch (error) {
      console.error('DELETE error:', error);
      throw error;
    }
  }
};
