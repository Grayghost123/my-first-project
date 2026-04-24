// dateHelper.js - Date utility functions
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getDaysUntil = (date) => {
  const now = new Date();
  const target = new Date(date);
  const difference = target - now;
  return Math.ceil(difference / (1000 * 60 * 60 * 24));
};

export const isOverdue = (date) => {
  return getDaysUntil(date) < 0;
};
