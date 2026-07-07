import React from 'react';
import './CartSummary.css';

const CartSummary = ({ items, onCheckout }) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 50 ? 0 : 10; // Free shipping over $50
  const total = subtotal + tax + shipping;

  return (
    <div className="cart-summary">
      <h3 className="summary-title">Order Summary</h3>
      <div className="summary-row">
        <span>Subtotal</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>
      <div className="summary-row">
        <span>Estimated Tax</span>
        <span>${tax.toFixed(2)}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
      </div>
      <div className="summary-row total">
        <span>Total</span>
        <span>${total.toFixed(2)}</span>
      </div>
      <button 
        className="checkout-btn"
        onClick={onCheckout}
        disabled={items.length === 0}
      >
        Proceed to Checkout
      </button>
    </div>
  );
};

export default CartSummary;
