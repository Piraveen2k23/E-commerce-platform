import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    country: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTimeout(() => {
      navigate('/order-success');
    }, 1000);
  };

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>
      
      <div className="checkout-container">
        <form onSubmit={handleSubmit} className="checkout-form">
          <section className="form-section">
            <h2>Shipping Information</h2>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" value={formData.city} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>ZIP Code</label>
                <input type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Country</label>
              <select name="country" value={formData.country} onChange={handleChange} required>
                <option value="">Select Country</option>
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="UK">United Kingdom</option>
              </select>
            </div>
          </section>

          <section className="form-section">
            <h2>Payment Information</h2>
            <div className="form-group">
              <label>Card Number</label>
              <input type="text" name="cardNumber" value={formData.cardNumber} onChange={handleChange} placeholder="XXXX XXXX XXXX XXXX" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Expiry Date</label>
                <input type="text" name="expiryDate" value={formData.expiryDate} onChange={handleChange} placeholder="MM/YY" required />
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input type="text" name="cvv" value={formData.cvv} onChange={handleChange} placeholder="XXX" required />
              </div>
            </div>
          </section>

          <button type="submit" className="btn-place-order">Place Order</button>
        </form>

        <div className="order-summary-sidebar">
          <h2>Order Summary</h2>
          <div className="summary-item">
            <span>Smartphone X (1)</span>
            <span>$999.99</span>
          </div>
          <div className="summary-item">
            <span>Cotton T-Shirt (2)</span>
            <span>$59.98</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-item">
            <span>Subtotal</span>
            <span>$1059.97</span>
          </div>
          <div className="summary-item">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-item">
            <span>Tax</span>
            <span>$106.00</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-item total">
            <span>Total</span>
            <span>$1165.97</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
