import React from 'react';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-link">
        <div className="product-image-container">
          <img src={product.image || 'https://via.placeholder.com/200'} alt={product.name} className="product-image" />
        </div>
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-description">{product.description?.substring(0, 50)}...</p>
          <div className="product-price-rating">
            <span className="product-price">${product.price?.toFixed(2)}</span>
            <span className="product-rating">★ {product.rating || '4.5'}</span>
          </div>
        </div>
      </Link>
      <button 
        className="add-to-cart-btn"
        onClick={(e) => {
          e.preventDefault();
          onAddToCart(product);
        }}
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;
