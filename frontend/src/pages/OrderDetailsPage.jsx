import React from 'react';
import { useParams, Link } from 'react-router-dom';
import './OrderDetailsPage.css';

const OrderDetailsPage = () => {
  const { id } = useParams();
  
  const order = {
    id: id || 'ORD-847592',
    date: 'October 15, 2023',
    status: 'Delivered',
    shippingAddress: {
      name: 'John Doe',
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zip: '12345',
      country: 'USA'
    },
    paymentMethod: 'Visa ending in 4242',
    items: [
      { id: 1, name: 'Smartphone X', price: 999.99, quantity: 1, image: 'https://via.placeholder.com/80' },
      { id: 3, name: 'Cotton T-Shirt', price: 29.99, quantity: 2, image: 'https://via.placeholder.com/80' }
    ],
    subtotal: 1059.97,
    shipping: 0,
    tax: 106.00,
    total: 1165.97
  };

  return (
    <div className="order-details-page">
      <div className="page-header">
        <Link to="/order-history" className="back-link">&larr; Back to Order History</Link>
        <h1>Order Details</h1>
      </div>

      <div className="order-details-container">
        <div className="order-main">
          <div className="order-header-info">
            <div className="info-group">
              <span className="label">Order ID:</span>
              <span className="value">{order.id}</span>
            </div>
            <div className="info-group">
              <span className="label">Order Date:</span>
              <span className="value">{order.date}</span>
            </div>
            <div className="info-group">
              <span className="label">Status:</span>
              <span className={`status-badge status-${order.status.toLowerCase()}`}>
                {order.status}
              </span>
            </div>
          </div>

          <div className="order-items">
            <h2>Items in your order</h2>
            {order.items.map(item => (
              <div key={item.id} className="order-item">
                <img src={item.image} alt={item.name} />
                <div className="item-details">
                  <h3><Link to={`/products/${item.id}`}>{item.name}</Link></h3>
                  <p className="item-price">${item.price.toFixed(2)}</p>
                </div>
                <div className="item-quantity">
                  Qty: {item.quantity}
                </div>
                <div className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="order-sidebar">
          <div className="sidebar-section">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Item(s) Subtotal:</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
            </div>
            <div className="summary-row">
              <span>Tax:</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total">
              <span>Grand Total:</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="sidebar-section">
            <h2>Shipping Address</h2>
            <p className="address-line">{order.shippingAddress.name}</p>
            <p className="address-line">{order.shippingAddress.street}</p>
            <p className="address-line">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
            <p className="address-line">{order.shippingAddress.country}</p>
          </div>

          <div className="sidebar-section">
            <h2>Payment Method</h2>
            <p>{order.paymentMethod}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
