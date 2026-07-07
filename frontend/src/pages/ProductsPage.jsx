import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './ProductsPage.css';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const mockProducts = [
          { id: 1, name: 'Smartphone X', price: 999.99, category: 'electronics', image: 'https://via.placeholder.com/200' },
          { id: 2, name: 'Wireless Headphones', price: 199.99, category: 'electronics', image: 'https://via.placeholder.com/200' },
          { id: 3, name: 'Cotton T-Shirt', price: 29.99, category: 'clothing', image: 'https://via.placeholder.com/200' },
          { id: 4, name: 'Denim Jeans', price: 59.99, category: 'clothing', image: 'https://via.placeholder.com/200' },
          { id: 5, name: 'Coffee Maker', price: 89.99, category: 'home', image: 'https://via.placeholder.com/200' },
          { id: 6, name: 'Blender', price: 49.99, category: 'home', image: 'https://via.placeholder.com/200' },
        ];
        
        const params = new URLSearchParams(location.search);
        const category = params.get('category');
        
        let filteredProducts = mockProducts;
        if (category) {
          filteredProducts = mockProducts.filter(p => p.category === category);
        }
        
        setTimeout(() => {
          setProducts(filteredProducts);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching products:', error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [location.search]);

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="products-page">
      <h1>Our Products</h1>
      
      <div className="filters">
        <Link to="/products" className="filter-link">All</Link>
        <Link to="/products?category=electronics" className="filter-link">Electronics</Link>
        <Link to="/products?category=clothing" className="filter-link">Clothing</Link>
        <Link to="/products?category=home" className="filter-link">Home</Link>
      </div>

      <div className="products-grid">
        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          products.map(product => (
            <div key={product.id} className="product-card">
              <img src={product.image} alt={product.name} />
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="price">${product.price.toFixed(2)}</p>
                <Link to={`/products/${product.id}`} className="btn-view">View Details</Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
