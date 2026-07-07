import React from 'react';
import { Link } from 'react-router-dom';
import QuantitySelector from './QuantitySelector';
import './CartItem.css';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <div className="cart-item">
      <div className="cart-item-image">
        <img src={item.image || 'https://via.placeholder.com/100'} alt={item.name} />
      </div>
      <div className="cart-item-details">
        <Link to={`/product/${item.id}`} className="cart-item-title">
          {item.name}
        </Link>
        <p className="cart-item-price">${item.price?.toFixed(2)}</p>
      </div>
      <div className="cart-item-actions">
        <QuantitySelector 
          quantity={item.quantity} 
          onQuantityChange={(newQty) => onUpdateQuantity(item.id, newQty)} 
        />
        <button 
          className="cart-item-remove"
          onClick={() => onRemove(item.id)}
        >
          Remove
        </button>
      </div>
      <div className="cart-item-total">
        ${(item.price * item.quantity).toFixed(2)}
      </div>
    </div>
  );
};

export default CartItem;
