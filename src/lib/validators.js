// validators.js - Form validation utilities
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^\d{10}$|^\d{3}-\d{3}-\d{4}$/;
  return re.test(phone.replace(/\D/g, ''));
};

export const validateRequired = (value) => {
  return value && value.trim() !== '';
};

export const validateMinLength = (value, length) => {
  return value && value.length >= length;
};

export const validateMaxLength = (value, length) => {
  return value && value.length <= length;
};

export const validateCaseNumber = (caseNumber) => {
  // Example: CASE-2024-001
  const re = /^CASE-\d{4}-\d{3}$/;
  return re.test(caseNumber);
};
