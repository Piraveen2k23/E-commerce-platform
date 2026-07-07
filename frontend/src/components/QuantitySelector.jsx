import React from 'react';
import './QuantitySelector.css';

const QuantitySelector = ({ quantity, onQuantityChange, min = 1, max = 10 }) => {
  const handleDecrease = () => {
    if (quantity > min) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < max) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <div className="quantity-selector">
      <button 
        className="quantity-btn" 
        onClick={handleDecrease}
        disabled={quantity <= min}
      >
        -
      </button>
      <span className="quantity-display">{quantity}</span>
      <button 
        className="quantity-btn" 
        onClick={handleIncrease}
        disabled={quantity >= max}
      >
        +
      </button>
    </div>
  );
};

export default QuantitySelector;
