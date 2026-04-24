// constants.js - Application constants
const configuredServerBaseUrl = (import.meta.env.VITE_SERVER_BASE_URL || '').trim();

export const SERVER_BASE_URL = configuredServerBaseUrl;
export const API_BASE_URL = `${configuredServerBaseUrl}/api`;

export const CASE_STATUSES = ['open', 'closed', 'pending'];

export const ADVOCATE_STATUSES = ['active', 'inactive', 'on_leave'];

export const TASK_STATUSES = ['todo', 'in_progress', 'completed'];

export const PAGINATION_LIMIT = 10;

export const TIME_FORMATS = {
  DATE: 'YYYY-MM-DD',
  DATETIME: 'YYYY-MM-DD HH:mm',
  TIME: 'HH:mm'
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please try again.',
  INVALID_INPUT: 'Invalid input. Please check your data.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOTFOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error occurred. Please try again later.'
};
