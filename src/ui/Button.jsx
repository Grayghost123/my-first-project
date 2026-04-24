// Button.jsx - Reusable button component
import React from 'react';

const Button = ({ children, variant = 'primary', size = 'md', onClick, disabled = false, className = '', ...props }) => {
  const buttonClass = `btn btn-${variant} btn-${size} ${className}`;
  
  return (
    <button
      className={buttonClass}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
