// errorHandler.js - Error handling utilities
export const handleError = (error) => {
  if (error instanceof TypeError) {
    console.error('Type error:', error.message);
    return 'A type error occurred';
  }

  if (error instanceof SyntaxError) {
    console.error('Syntax error:', error.message);
    return 'A syntax error occurred';
  }

  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || 'Server error occurred';
  }

  if (error.request) {
    // Request made but no response
    return 'No response from server';
  }

  return error.message || 'An unknown error occurred';
};

export const logError = (error, context = '') => {
  console.error(`[ERROR${context ? ` - ${context}` : ''}]:`, error);
};
