import React from 'react';
import { Link } from 'react-router-dom';
import './OrderHistoryPage.css';

const OrderHistoryPage = () => {
  const orders = [
    {
      id: 'ORD-847592',
      date: '2023-10-15',
      total: 1165.97,
      status: 'Delivered',
      items: 3
    },
    {
      id: 'ORD-394857',
      date: '2023-09-02',
      total: 299.99,
      status: 'Shipped',
      items: 1
    },
    {
      id: 'ORD-128374',
      date: '2023-07-20',
      total: 45.50,
      status: 'Cancelled',
      items: 2
    }
  ];

  return (
    <div className="order-history-page">
      <div className="profile-sidebar">
        <div className="user-avatar">
          J
        </div>
        <h2>John Doe</h2>
        <p className="user-email">john.doe@example.com</p>
        <div className="profile-nav">
          <Link to="/profile">My Profile</Link>
          <Link to="/order-history" className="active">Order History</Link>
          <button className="btn-logout">Logout</button>
        </div>
      </div>
      
      <div className="history-content">
        <h1>Order History</h1>
        
        {orders.length === 0 ? (
          <div className="no-orders">
            <p>You haven't placed any orders yet.</p>
            <Link to="/products" className="btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            <div className="orders-header">
              <span>Order ID</span>
              <span>Date</span>
              <span>Total</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            
            {orders.map(order => (
              <div key={order.id} className="order-row">
                <span className="order-id">{order.id}</span>
                <span>{order.date}</span>
                <span>${order.total.toFixed(2)}</span>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
                <span>
                  <Link to={`/order-details/${order.id}`} className="btn-view-order">
                    View Details
                  </Link>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
