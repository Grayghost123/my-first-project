// Input.jsx - Reusable input component
import React from 'react';

const Input = ({ label, type = 'text', placeholder, value, onChange, error, required, disabled, ...props }) => {
  return (
    <div className="input-group">
      {label && (
        <label className={required ? 'required' : ''}>
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={error ? 'input-error' : ''}
        {...props}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  );
};

export default Input;
