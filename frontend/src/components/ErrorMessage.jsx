import React from 'react';
import './ErrorMessage.css';

const ErrorMessage = ({ message }) => {
  return (
    <div className="error-message-container">
      <div className="error-icon">⚠️</div>
      <p className="error-text">{message || "An unexpected error occurred."}</p>
    </div>
  );
};

export default ErrorMessage;
