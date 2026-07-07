import React from 'react';
import './SortDropdown.css';

const SortDropdown = ({ value, onChange }) => {
  return (
    <div className="sort-dropdown">
      <label htmlFor="sort-select" className="sort-label">Sort by:</label>
      <select 
        id="sort-select" 
        className="sort-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="featured">Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating">Highest Rated</option>
        <option value="newest">Newest Arrivals</option>
      </select>
    </div>
  );
};

export default SortDropdown;
