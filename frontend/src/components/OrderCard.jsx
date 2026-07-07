import React from 'react';
import './OrderCard.css';

const OrderCard = ({ order }) => {
  return (
    <div className="order-card">
      <div className="order-header">
        <div className="order-info">
          <span className="order-label">Order placed:</span>
          <span className="order-value">{new Date(order.date).toLocaleDateString()}</span>
        </div>
        <div className="order-info">
          <span className="order-label">Total:</span>
          <span className="order-value">${order.total.toFixed(2)}</span>
        </div>
        <div className="order-info">
          <span className="order-label">Order #:</span>
          <span className="order-value">{order.id}</span>
        </div>
        <div className="order-status">
          Status: <span className={`status-badge status-${order.status.toLowerCase()}`}>{order.status}</span>
        </div>
      </div>
      <div className="order-items">
        {order.items.map((item, index) => (
          <div key={index} className="order-item">
            <div className="order-item-image">
              <img src={item.image || 'https://via.placeholder.com/60'} alt={item.name} />
            </div>
            <div className="order-item-details">
              <p className="order-item-name">{item.name}</p>
              <p className="order-item-qty">Qty: {item.quantity}</p>
            </div>
            <div className="order-item-price">
              ${(item.price * item.quantity).toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderCard;
