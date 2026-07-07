import React from 'react';
import { Link } from 'react-router-dom';
import './OrderSuccessPage.css';

const OrderSuccessPage = () => {
  return (
    <div className="order-success-page">
      <div className="success-container">
        <div className="success-icon">✓</div>
        <h1>Order Placed Successfully!</h1>
        <p>Thank you for your purchase. Your order number is <strong>#ORD-{Math.floor(Math.random() * 1000000)}</strong>.</p>
        <p>We've sent a confirmation email with your order details.</p>
        
        <div className="action-buttons">
          <Link to="/products" className="btn-primary">Continue Shopping</Link>
          <Link to="/order-history" className="btn-secondary">View Order History</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
