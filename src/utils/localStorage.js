// localStorage.js - Local storage utilities
export const localStorage = {
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('localStorage set error:', error);
    }
  },

  get(key) {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('localStorage get error:', error);
      return null;
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error('localStorage remove error:', error);
    }
  },

  clear() {
    try {
      window.localStorage.clear();
    } catch (error) {
      console.error('localStorage clear error:', error);
    }
  }
};
