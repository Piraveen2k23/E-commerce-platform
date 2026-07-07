import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="home-page">
      <section className="hero-section">
        <h1>Welcome to E-Shop</h1>
        <p>Discover the best products at unbeatable prices.</p>
        <Link to="/products" className="btn-primary">Shop Now</Link>
      </section>
      
      <section className="featured-products">
        <h2>Featured Categories</h2>
        <div className="category-grid">
          <div className="category-card">
            <h3>Electronics</h3>
            <Link to="/products?category=electronics">View Products</Link>
          </div>
          <div className="category-card">
            <h3>Clothing</h3>
            <Link to="/products?category=clothing">View Products</Link>
          </div>
          <div className="category-card">
            <h3>Home & Kitchen</h3>
            <Link to="/products?category=home">View Products</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
