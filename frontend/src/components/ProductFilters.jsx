import React, { useState } from 'react';
import './ProductFilters.css';

const ProductFilters = ({ categories, onFilterChange }) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setSelectedCategory(val);
    onFilterChange({ category: val, priceRange });
  };

  const handlePriceChange = (e, type) => {
    const val = Number(e.target.value);
    const newRange = { ...priceRange, [type]: val };
    setPriceRange(newRange);
    onFilterChange({ category: selectedCategory, priceRange: newRange });
  };

  return (
    <div className="product-filters">
      <h3 className="filters-title">Filters</h3>
      
      <div className="filter-group">
        <label className="filter-label">Category</label>
        <select 
          className="filter-select"
          value={selectedCategory} 
          onChange={handleCategoryChange}
        >
          <option value="">All Categories</option>
          {categories?.map(cat => (
            <option key={cat.id} value={cat.name}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Price Range</label>
        <div className="price-inputs">
          <input 
            type="number" 
            placeholder="Min" 
            value={priceRange.min}
            onChange={(e) => handlePriceChange(e, 'min')}
            className="price-input"
          />
          <span>-</span>
          <input 
            type="number" 
            placeholder="Max" 
            value={priceRange.max}
            onChange={(e) => handlePriceChange(e, 'max')}
            className="price-input"
          />
        </div>
      </div>
      
      <button 
        className="clear-filters-btn"
        onClick={() => {
          setSelectedCategory('');
          setPriceRange({ min: 0, max: 1000 });
          onFilterChange({ category: '', priceRange: { min: 0, max: 1000 } });
        }}
      >
        Clear Filters
      </button>
    </div>
  );
};

export default ProductFilters;
