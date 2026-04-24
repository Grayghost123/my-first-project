export const AUTH_STORAGE_KEY = 'cms_auth_session';

export const getStoredAuth = () => {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Failed to read auth session:', error);
    return null;
  }
};

export const setStoredAuth = (value) => {
  try {
    if (!value) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to store auth session:', error);
  }
};
