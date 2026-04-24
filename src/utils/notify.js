export const notify = {
  success: (message) => {
    console.log('Success:', message);
  },

  error: (message) => {
    console.error('Error:', message);
  },

  warning: (message) => {
    console.warn('Warning:', message);
  },

  info: (message) => {
    console.info('Info:', message);
  }
};
